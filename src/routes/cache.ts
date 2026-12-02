import { Router } from "express";
import { supabase } from "../lib/supabase.js";

const router = Router();
const CACHE_TABLE = "youtubeoke_cache";

router.get("/:q", async (req, res) => {
  const { data, error } = await supabase
    .from(CACHE_TABLE)
    .select()
    .or(
      `data->>title.ilike.%${req.params.q}%,data->>channelTitle.ilike.%${req.params.q}%`,
    );

  if (error) {
    res.json({ error: error });
  } else {
    res.json({ data: data });
  }
});

router.post("/", async (req, res) => {
  const { data, error } = await supabase
    .from(CACHE_TABLE)
    .upsert({
      id: req.body.id,
      data: req.body.data,
    })
    .select();

  if (error) {
    res.json({ error: error });
  } else {
    res.json({ data: data });
  }
});

export default router;
