import { useMemo, useState } from "react";
import useRuntimeConfig from "../util/useRuntimeConfig";

export default function useRemoteView() {
  const { noDownloads } = useRuntimeConfig();
  const views = useMemo(
    () =>
      noDownloads
        ? ["Faves", "Search", "Queue"]
        : ["Song Book", "Search", "Queue"],
    [noDownloads],
  );
  const [currentView, setCurrentView] = useState("Search");

  return { currentView, setCurrentView, views };
}
