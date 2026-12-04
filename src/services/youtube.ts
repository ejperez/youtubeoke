import { BLOCKED_CHANNELS } from "../config.js";
import {
  isFallbackPageToken,
  searchNextPage as searchFallbackNextPage,
  searchVideos as searchFallbackVideos,
} from "./youtube-fallback.js";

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
  nextPage?: string | undefined;
}

const FALLBACK_ERROR_REASONS = new Set(["quotaExceeded", "rateLimitExceeded"]);

const normalizeQuery = (query: string) =>
  query.trim().replace(/\s+/g, " ").toLowerCase();

const normalizeFallbackItems = (
  items: YoutubeSearchNormalizedResponse["items"],
) =>
  items.filter((item) => !BLOCKED_CHANNELS.includes(item.channelTitle || ""));

const normalizeFallbackResponse = (
  response: YoutubeSearchNormalizedResponse,
): YoutubeSearchNormalizedResponse => ({
  ...response,
  items: normalizeFallbackItems(response.items),
});

export const searchVideos = async (
  query: string,
  pageToken?: string,
): Promise<YoutubeSearchNormalizedResponse> => {
  const normalizedQuery = normalizeQuery(query);

  if (normalizedQuery.length < 3) {
    throw new Error("Search query must be at least 3 characters.");
  }

  if (pageToken && isFallbackPageToken(pageToken)) {
    return normalizeFallbackResponse(await searchFallbackNextPage(pageToken));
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

    const errorDetails = error?.error?.errors;
    const reasons: unknown[] = Array.isArray(errorDetails)
      ? errorDetails.map((apiError: { reason?: unknown }) => apiError?.reason)
      : [];

    if (
      response.status === 403 &&
      reasons.some(
        (reason) =>
          typeof reason === "string" && FALLBACK_ERROR_REASONS.has(reason),
      )
    ) {
      const fallback = await searchFallbackVideos(query);
      return normalizeFallbackResponse(fallback);
    }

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
    nextPage: data.nextPageToken,
  };
};
