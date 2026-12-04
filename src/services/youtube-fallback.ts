async function fetchNextPage(token: string, config: YouTubeConfig) {
  const url = new URL("https://www.youtube.com/youtubei/v1/search");

  url.searchParams.set("key", config.apiKey);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://www.youtube.com",
      Referer: "https://www.youtube.com/",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    },
    body: JSON.stringify({
      context: config.context,
      continuation: token,
    }),
  });

  if (!response.ok) {
    throw new Error(`YouTube pagination failed: ${response.status}`);
  }

  return response.json();
}

interface YouTubeConfig {
  apiKey: string;
  context: Record<string, any>;
}

interface FallbackPageState {
  token: string;
  config: YouTubeConfig;
}

const FALLBACK_PAGE_TOKEN_PREFIX = "ytf.";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const encodeFallbackPageToken = (state: FallbackPageState) =>
  `${FALLBACK_PAGE_TOKEN_PREFIX}${Buffer.from(
    JSON.stringify(state),
    "utf8",
  ).toString("base64url")}`;

const decodeFallbackPageToken = (pageToken: string): FallbackPageState => {
  let state: unknown;

  try {
    state = JSON.parse(
      Buffer.from(
        pageToken.slice(FALLBACK_PAGE_TOKEN_PREFIX.length),
        "base64url",
      ).toString("utf8"),
    );
  } catch (error) {
    throw new Error("Invalid YouTube fallback page token.", { cause: error });
  }

  if (
    !isRecord(state) ||
    typeof state.token !== "string" ||
    !state.token ||
    !isRecord(state.config) ||
    typeof state.config.apiKey !== "string" ||
    !isRecord(state.config.context)
  ) {
    throw new Error("Invalid YouTube fallback page token.");
  }

  return {
    token: state.token,
    config: {
      apiKey: state.config.apiKey,
      context: state.config.context,
    },
  };
};

export const isFallbackPageToken = (pageToken: string) =>
  pageToken.startsWith(FALLBACK_PAGE_TOKEN_PREFIX);

function extractYouTubeConfig(html: string): YouTubeConfig {
  const match = html.match(/ytcfg\.set\(({.*?})\);/);

  if (!match) {
    throw new Error("YouTube configuration not found.");
  }

  const configJson = match[1];

  if (!configJson) {
    throw new Error("Invalid YouTube configuration.");
  }

  const config = JSON.parse(configJson);

  if (
    typeof config.INNERTUBE_API_KEY !== "string" ||
    !config.INNERTUBE_CONTEXT
  ) {
    throw new Error("Incomplete YouTube configuration.");
  }

  return {
    apiKey: config.INNERTUBE_API_KEY,
    context: config.INNERTUBE_CONTEXT,
  };
}

function extractContinuationToken(data: any): string | null {
  // Initial search response
  const initialSections =
    data?.contents?.twoColumnSearchResultsRenderer?.primaryContents
      ?.sectionListRenderer?.contents ?? [];

  // Search the initial result sections from the end.
  for (const section of [...initialSections].reverse()) {
    const token =
      section?.continuationItemRenderer?.continuationEndpoint
        ?.continuationCommand?.token;

    if (token) return token;
  }

  // Subsequent page response
  const commands = [
    ...(data?.onResponseReceivedCommands ?? []),
    ...(data?.onResponseReceivedEndpoints ?? []),
  ];

  for (const command of commands) {
    const items =
      command?.appendContinuationItemsAction?.continuationItems ??
      command?.reloadContinuationItemsCommand?.continuationItems ??
      [];

    for (const item of [...items].reverse()) {
      const token =
        item?.continuationItemRenderer?.continuationEndpoint
          ?.continuationCommand?.token;

      if (token) return token;
    }
  }

  return null;
}

interface YouTubeVideo {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
}

function extractVideos(data: any): YouTubeVideo[] {
  const videos: YouTubeVideo[] = [];

  function traverse(node: any) {
    if (!node || typeof node !== "object") {
      return;
    }

    if (node.videoRenderer) {
      const video = node.videoRenderer;

      if (typeof video.videoId !== "string") {
        return;
      }

      videos.push({
        id: video.videoId,
        title:
          video.title?.runs?.map((r: any) => r.text).join("") ??
          video.title?.simpleText ??
          "",
        channelTitle: video.ownerText?.runs?.[0]?.text ?? "",
        thumbnail: video.thumbnail?.thumbnails?.at(-1)?.url ?? "",
      });

      return;
    }

    if (Array.isArray(node)) {
      node.forEach(traverse);
      return;
    }

    Object.values(node).forEach(traverse);
  }

  traverse(data);

  return videos;
}

function extractInitialData(html: string) {
  const marker = "ytInitialData";
  const markerIndex = html.indexOf(marker);

  if (markerIndex === -1) {
    throw new Error("YouTube initialization data not found.");
  }

  const start = html.indexOf("{", markerIndex);

  if (start === -1) {
    throw new Error("Invalid YouTube initialization data.");
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < html.length; i++) {
    const char = html[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }

      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === "{") {
      depth++;
    } else if (char === "}") {
      depth--;

      if (depth === 0) {
        return JSON.parse(html.slice(start, i + 1));
      }
    }
  }

  throw new Error("Incomplete YouTube initialization data.");
}

export const searchVideos = async (query: string) => {
  const url = new URL("https://www.youtube.com/results");

  url.searchParams.set("search_query", query);

  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });

  if (!response.ok) {
    throw new Error(`YouTube error: ${response.status}`);
  }

  const html = await response.text();

  const initialData = extractInitialData(html);
  const config = extractYouTubeConfig(html);
  const nextPageToken = extractContinuationToken(initialData);

  return {
    items: extractVideos(initialData),
    nextPage: nextPageToken
      ? encodeFallbackPageToken({ token: nextPageToken, config })
      : undefined,
  };
};

export const searchNextPage = async (pageToken: string) => {
  const state = decodeFallbackPageToken(pageToken);
  const data = await fetchNextPage(state.token, state.config);
  const nextPageToken = extractContinuationToken(data);

  return {
    items: extractVideos(data),
    nextPage: nextPageToken
      ? encodeFallbackPageToken({
          token: nextPageToken,
          config: state.config,
        })
      : undefined,
  };
};
