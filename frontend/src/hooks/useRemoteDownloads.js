import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { getRoomId, socket } from "../util/socket";
import { BACKEND_URL } from "../util/config";
import { fetchJson } from "../util/api";

const BACKEND_API = BACKEND_URL + "/api/downloads";

export default function useRemoteDownloads() {
  const [latestDownloadedId, setLatestDownloadedId] = useState(null);
  const [latestFailedId, setLatestFailedId] = useState(null);
  const downloadMutation = useMutation({
    mutationFn: ({ id, addToQueue }) =>
      fetchJson(BACKEND_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          add_to_queue: addToQueue,
          roomId: getRoomId(),
        }),
      }),
  });

  // Handle sync events from server
  useEffect(() => {
    const handleSyncEvent = (data) => {
      console.log(data);

      switch (data.action) {
        case "download-finished":
          setLatestDownloadedId(data.payload.id);

          break;
        case "download-failed":
          setLatestFailedId(data.payload.id);

          break;
      }
    };

    socket.on("sync-event", handleSyncEvent);

    return () => {
      socket.off("sync-event", handleSyncEvent);
    };
  }, []);

  const download = (id, addToQueue = false) =>
    downloadMutation.mutateAsync({ id, addToQueue });

  return {
    download,
    downloadError: downloadMutation.error?.message ?? null,
    latestDownloadedId,
    latestFailedId,
  };
}
