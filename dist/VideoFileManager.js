import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { SERVER_URL, VIDEO_FILENAME_DELIMITER } from "./config.js";
const compareVideoTitles = (a, b) => a.title.localeCompare(b.title, undefined, {
    numeric: true,
    sensitivity: "base",
});
class VideoFileManager {
    #videos = new Map();
    ready;
    #getVideosMatchCount = 0;
    #videoDirectory;
    constructor(videoDirectory) {
        this.#videoDirectory = videoDirectory;
        this.ready = this.scan();
    }
    getVideosMatchCount() {
        return this.#getVideosMatchCount;
    }
    getVideos({ perPage = 10, currentPage = 1, sortBy = "createdAt", search = "", } = {}) {
        let videos = Array.from(this.#videos.values())
            .sort((a, b) => {
            if (sortBy === "title")
                return compareVideoTitles(a, b);
            const createdAtDifference = b.createdAt - a.createdAt;
            return createdAtDifference || compareVideoTitles(a, b);
        })
            .map(({ id, channelName, title }) => ({
            id,
            channelName,
            title,
        }));
        const searchTerm = search.toLowerCase();
        if (search !== "") {
            videos = videos.filter((video) => video.title.toLowerCase().includes(searchTerm) ||
                video.channelName.toLocaleLowerCase().includes(searchTerm));
        }
        if (!Number.isInteger(perPage) ||
            perPage < 1 ||
            !Number.isInteger(currentPage) ||
            currentPage < 1) {
            throw new RangeError("perPage and currentPage must be positive integers.");
        }
        const startIndex = (currentPage - 1) * perPage;
        this.#getVideosMatchCount = videos.length;
        return videos.slice(startIndex, startIndex + perPage);
    }
    getVideo(id) {
        const video = this.#videos.get(id);
        if (!video)
            return undefined;
        return video;
    }
    async scan() {
        this.#videos.clear();
        const files = await readdir(this.#videoDirectory, {
            withFileTypes: true,
        });
        for (const file of files) {
            if (!file.isFile() || path.extname(file.name).toLowerCase() !== ".mp4") {
                continue;
            }
            const filePath = path.resolve(this.#videoDirectory, file.name);
            const videoUrl = new URL(`/static/downloads/${encodeURIComponent(file.name)}`, SERVER_URL).toString();
            const fileStats = await stat(filePath);
            const [title = "", id = "", channelName = ""] = file.name.split(VIDEO_FILENAME_DELIMITER);
            this.#videos.set(id, {
                id,
                channelName: channelName.replace(".mp4", ""),
                title,
                filePath: videoUrl,
                createdAt: fileStats.birthtimeMs,
            });
        }
    }
}
export default VideoFileManager;
//# sourceMappingURL=VideoFileManager.js.map