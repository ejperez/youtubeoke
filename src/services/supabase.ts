import { createClient } from "@supabase/supabase-js";
import { type VideoFile } from "../VideoFileManager.js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const CACHE_TABLE = "cache";
const SCHEMA = "youtubeoke";

export const searchCache = async (q: string, from: number, to: number) => {
  const { data, error, count } = await supabase
    .schema(SCHEMA)
    .from(CACHE_TABLE)
    .select("*", { count: "estimated" })
    .or(`data->>title.ilike.%${q}%,data->>channelTitle.ilike.%${q}%`)
    .order("data->>title", { ascending: true })
    .range(from, to);

  return { data, error, count };
};

export const addToCache = async (id: string, videoData: VideoFile) => {
  const { data, error } = await supabase
    .schema(SCHEMA)
    .from(CACHE_TABLE)
    .upsert({
      id: id,
      data: videoData,
    })
    .select();

  return { data, error };
};
