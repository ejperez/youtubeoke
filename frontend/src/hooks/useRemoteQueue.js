import { useEffect, useState } from "react";
import { emitEvent, socket } from "../util/socket";

export default function useRemoteQueue() {
  const [currentQueue, setCurrentQueue] = useState([]);
  const [isQueueLoading, setIsQueueLoading] = useState(true);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [playerIsPlaying, setPlayerIsPlaying] = useState(null);
  const [hasError, setHasError] = useState(false);

  const handleSkip = () => {
    setHasError(false);
    emitEvent("skip-video");
  };
  const handlePlayInYT = () => {
    setHasError(false);
    emitEvent("watch-in-yt");
  };

  useEffect(() => {
    const handleSyncEvent = (data) => {
      console.log(data);

      switch (data.action) {
        case "current-queue":
          setCurrentQueue(data.payload.queue);
          setCurrentVideo(data.payload.currentVideo);
          setIsQueueLoading(false);

          break;
        case "player-status-changed":
          setPlayerIsPlaying(data.payload.isPlaying);

          break;

        case "video-error":
          setHasError(true);

          break;
        case "skipped-video":
        case "watched-in-yt":
          setHasError(false);

          break;
      }
    };

    socket.on("sync-event", handleSyncEvent);
    emitEvent("get-queue");
    emitEvent("get-player-state");

    return () => {
      socket.off("sync-event", handleSyncEvent);
    };
  }, []);

  return {
    currentQueue,
    currentVideo,
    playerIsPlaying,
    isQueueLoading,
    hasError,
    handleSkip,
    handlePlayInYT,
  };
}
