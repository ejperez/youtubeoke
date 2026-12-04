import { Router } from "express";
import VideoFileManager from "../VideoFileManager.js";
import {
  searchVideos,
  type YoutubeSearchNormalizedResponse,
} from "../services/youtube.js";

function createSearchRouter(videoFileManager: VideoFileManager) {
  const router = Router();
  const addIsDownloadedField = (response: YoutubeSearchNormalizedResponse) => {
    response.items = response.items.map((item) => {
      return {
        ...item,
        isDownloaded: videoFileManager.getVideo(item.id) !== undefined,
      };
    });

    return response;
  };

  router.get("/:q", async (req, res) => {
    const results = await searchVideos(req.params.q);
    return res.send(addIsDownloadedField(results));
  });

  router.get("/:q/:nextPageToken", async (req, res) => {
    const results = await searchVideos(req.params.q, req.params.nextPageToken);
    return res.send(addIsDownloadedField(results));
  });

  return router;
}

export default createSearchRouter;
