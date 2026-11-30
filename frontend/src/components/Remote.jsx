import { useEffect, useState } from "react";
import useRemoteView from "../hooks/useRemoteView";
import RemoteNav from "./RemoteNav";
import RemoteSearch from "./RemoteSearch";
import RemoteSongBook from "./RemoteSongBook";
import RemoteQueue from "./RemoteQueue";
import RemoteFaves from "./RemoteFaves";
import RemoteQR from "./RemoteQR";
import { joinRoom } from "../util/socket";
import useRemoteFaves from "../hooks/useRemoteFaves";
import { createContext, useContext } from "react";
import { RuntimeConfigContext } from "../util/runtimeConfigContext";

export const RemoteContext = createContext(null);

export default function Remote() {
  const { currentView, setCurrentView, views } = useRemoteView();
  const roomId = new URLSearchParams(window.location.search).get("room");
  const [joinResult, setJoinResult] = useState(null);
  const { faves, addFave, isInFaves, removeFromFaves } = useRemoteFaves();
  const { noDownloads } = useContext(RuntimeConfigContext);

  useEffect(() => {
    let isActive = true;

    if (!roomId || !/^\d{8}$/.test(roomId)) return;

    joinRoom(roomId)
      .then(() => {
        if (isActive) setJoinResult({ roomId, status: "joined" });
      })
      .catch((error) => {
        console.error("Unable to join player room:", error);
        if (isActive) setJoinResult({ roomId, status: "failed" });
      });

    return () => {
      isActive = false;
    };
  }, [roomId]);

  if (!roomId || !/^\d{8}$/.test(roomId)) {
    return (
      <div className="p-4" role="alert">
        This remote link is missing a valid player room.
      </div>
    );
  }

  const roomStatus =
    joinResult?.roomId === roomId ? joinResult.status : "joining";

  if (roomStatus !== "joined") {
    const message =
      roomStatus === "failed"
        ? "Unable to connect to this player. Please try again."
        : "Connecting to player...";

    return (
      <div className="p-4" role={roomStatus === "failed" ? "alert" : "status"}>
        {message}
      </div>
    );
  }

  return (
    <RemoteContext.Provider
      value={{ faves, addFave, isInFaves, removeFromFaves }}
    >
      <div className="mb-13 pt-2">
        {!noDownloads && (
          <RemoteSongBook isActive={currentView === "Song Book"} />
        )}
        <RemoteSearch isActive={currentView === "Search"} />
        <RemoteQueue isActive={currentView === "Queue"} />
        <RemoteFaves isActive={currentView === "Faves"} />
        <RemoteQR isActive={currentView === "QR"} />
      </div>
      <footer>
        <RemoteNav
          {...{
            currentView,
            setCurrentView,
            views,
          }}
        />
      </footer>
    </RemoteContext.Provider>
  );
}
