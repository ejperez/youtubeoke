import { Router, type Request, type Response } from "express";
import VideoFileManager, {
  type VideoSortOrder,
  type VideoFile,
} from "../VideoFileManager.js";
import { NO_DOWNLOADS } from "../config.js";
import { supabase } from "../lib/supabase.js";

const CACHE_TABLE = "youtubeoke_cache";

interface SongResponse {
  data: VideoFile[];
  max_pages: number;
}

function createSongsRouter(videoFileManager: VideoFileManager) {
  const router = Router();
  let responseData: SongResponse | null = null;

  router.get("/", async (req: Request, res: Response) => {
    const search = req.query.search as string;
    const sortBy = req.query.sort as VideoSortOrder;
    const currentPage = parseInt(req.query.page as string) || 1;
    const perPage = parseInt(req.query.per_page as string) || 10;

    if (NO_DOWNLOADS) {
      const from = (currentPage - 1) * perPage;
      const to = from + perPage - 1;

      const { data, error, count } = await supabase
        .from(CACHE_TABLE)
        .select()
        .or(
          `data->>title.ilike.%${search}%,data->>channelTitle.ilike.%${search}%`,
        )
        .order("data->>title", { ascending: true })
        .range(from, to);

      if (error) {
        res.json({ error: error });
      } else {
        responseData = {
          data: data.map((item) => ({
            id: item.id,
            title: item.data.title,
            channelTitle: item.data.channelTitle,
          })),
          max_pages: Math.ceil(count ?? 0 / perPage),
        };
      }
    } else {
      await videoFileManager.ready;
      const results = videoFileManager.getVideos({
        perPage,
        currentPage,
        search,
        sortBy,
      });

      responseData = {
        data: results,
        max_pages: Math.ceil(videoFileManager.getVideosMatchCount() / perPage),
      };
    }

    res.json(responseData);
  });

  return router;
}

export default createSongsRouter;
