import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { SERVER_URL, VIDEO_FILENAME_DELIMITER } from "./config.js";

export type VideoSortOrder = "title" | "createdAt";

export type VideoFile = {
  id: string;
  channelTitle: string;
  title: string;
};

export type VideoLocation = {
  id: string;
  filePath: string;
};

const compareVideoTitles = (a: VideoFile, b: VideoFile) =>
  a.title.localeCompare(b.title, undefined, {
    numeric: true,
    sensitivity: "base",
  });

type StoredVideoFile = VideoFile & {
  filePath: string;
  createdAt: number;
};

type GetVideosParam = {
  perPage?: number;
  currentPage?: number;
  sortBy?: VideoSortOrder;
  search?: string;
};

class VideoFileManager {
  #videos = new Map<string, StoredVideoFile>();
  readonly ready: Promise<void>;
  #getVideosMatchCount: number = 0;
  #videoDirectory: string;

  constructor(videoDirectory: string) {
    this.#videoDirectory = videoDirectory;
    this.ready = this.scan();
  }

  getVideosMatchCount(): number {
    return this.#getVideosMatchCount;
  }

  getVideos({
    perPage = 10,
    currentPage = 1,
    sortBy = "createdAt",
    search = "",
  }: GetVideosParam = {}): VideoFile[] {
    let videos: VideoFile[] = Array.from(this.#videos.values())
      .sort((a, b) => {
        if (sortBy === "title") return compareVideoTitles(a, b);

        const createdAtDifference = b.createdAt - a.createdAt;
        return createdAtDifference || compareVideoTitles(a, b);
      })
      .map(({ id, channelTitle, title }) => ({
        id,
        channelTitle,
        title,
      }));

    const searchTerm = search.toLowerCase();
    if (search !== "") {
      videos = videos.filter(
        (video) =>
          video.title.toLowerCase().includes(searchTerm) ||
          video.channelTitle.toLocaleLowerCase().includes(searchTerm),
      );
    }

    if (
      !Number.isInteger(perPage) ||
      perPage < 1 ||
      !Number.isInteger(currentPage) ||
      currentPage < 1
    ) {
      throw new RangeError(
        "perPage and currentPage must be positive integers.",
      );
    }

    const startIndex = (currentPage - 1) * perPage;
    this.#getVideosMatchCount = videos.length;
    return videos.slice(startIndex, startIndex + perPage);
  }

  getVideo(id: string): StoredVideoFile | undefined {
    const video = this.#videos.get(id);
    if (!video) return undefined;

    return video;
  }

  async scan(): Promise<void> {
    this.#videos.clear();

    const files = await readdir(this.#videoDirectory, {
      withFileTypes: true,
    });

    for (const file of files) {
      if (!file.isFile() || path.extname(file.name).toLowerCase() !== ".mp4") {
        continue;
      }

      const filePath = path.resolve(this.#videoDirectory, file.name);
      const videoUrl = new URL(
        `/static/downloads/${encodeURIComponent(file.name)}`,
        SERVER_URL,
      ).toString();

      const fileStats = await stat(filePath);
      const [title = "", id = "", channelTitle = ""] = file.name.split(
        VIDEO_FILENAME_DELIMITER,
      );

      this.#videos.set(id, {
        id,
        channelTitle: channelTitle.replace(".mp4", ""),
        title,
        filePath: videoUrl,
        createdAt: fileStats.birthtimeMs,
      });
    }
  }
}

export default VideoFileManager;
