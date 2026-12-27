import { useEffect, useState } from "react";
import useRemoteView from "../../hooks/useRemoteView";
import Nav from "./Nav";
import Search from "./Search";
import SongBook from "./SongBook";
import Queue from "./Queue";
import Faves from "./Faves";
import QR from "./QR";
import { joinRoom } from "../../util/socket";
import useRemoteFaves from "../../hooks/useRemoteFaves";
import { createContext } from "react";

export const RemoteContext = createContext(null);

export default function Index() {
  const { currentView, setCurrentView, views } = useRemoteView();
  const roomId = new URLSearchParams(window.location.search).get("room");
  const [joinResult, setJoinResult] = useState(null);
  const { faves, addFave, isInFaves, removeFromFaves } = useRemoteFaves();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [currentView]);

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
      <div className="mb-13">
        <SongBook isActive={currentView === "Songs"} />
        <Search isActive={currentView === "Search"} />
        <Queue isActive={currentView === "Queue"} />
        <Faves isActive={currentView === "Faves"} />
        <QR isActive={currentView === "QR"} />
      </div>
      <footer>
        <Nav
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
