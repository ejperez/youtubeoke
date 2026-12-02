import { BLOCKED_CHANNELS } from "../config.js";

const YOUTUBE_API_URL = "https://www.googleapis.com/youtube/v3/search";

interface YouTubeSearchResponse {
  items: Array<{
    id: {
      videoId?: string;
    };
    snippet: {
      title: string;
      channelTitle: string;
      thumbnails: {
        default?: { url: string };
      };
    };
  }>;
  nextPageToken?: string;
}

export interface YoutubeSearchNormalizedResponse {
  items: Array<{
    id: string;
    title: string;
    channelTitle: string;
    thumbnail: string;
  }>;
  nextPageToken?: string | undefined;
}

const normalizeQuery = (query: string) =>
  query.trim().replace(/\s+/g, " ").toLowerCase();

export const searchVideos = async (
  query: string,
  pageToken?: string,
): Promise<YoutubeSearchNormalizedResponse> => {
  const normalizedQuery = normalizeQuery(query);

  if (normalizedQuery.length < 3) {
    throw new Error("Search query must be at least 3 characters.");
  }

  const params = new URLSearchParams({
    part: "snippet",
    q: query,
    type: "video",
    maxResults: "50",
    relevanceLanguage: "en",
    order: "relevance",
    key: process.env.YOUTUBE_DATA_API_KEY!,
  });

  if (pageToken) {
    params.set("pageToken", pageToken);
  }

  const response = await fetch(`${YOUTUBE_API_URL}?${params}`);

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.error?.message ?? `YouTube API error: ${response.status}`,
    );
  }

  const data = (await response.json()) as YouTubeSearchResponse;

  return {
    items: data.items
      .filter((item) => item.id.videoId)
      .filter(
        (item) => !BLOCKED_CHANNELS.includes(item.snippet.channelTitle || ""),
      )
      .map((item) => ({
        id: item.id.videoId!,
        title: item.snippet.title,
        channelTitle: item.snippet.channelTitle,
        thumbnail: item.snippet.thumbnails.default?.url ?? "",
      })),
    nextPageToken: data.nextPageToken,
  };
};
