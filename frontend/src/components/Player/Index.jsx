import Home from "./Home";
import StatusBar from "./StatusBar";
import usePlayer from "../../hooks/usePlayer";
import Score from "./Score";
import Frame from "./Frame";
import Error from "./Error";
import { useState } from "react";

export default function Index() {
  const [roomId] = useState(() => {
    const storedRoomId = localStorage.getItem("room_id");

    if (storedRoomId) {
      return storedRoomId;
    }

    const newRoomId = String(
      Math.floor(10_000_000 + Math.random() * 90_000_000),
    );
    localStorage.setItem("room_id", newRoomId);

    return newRoomId;
  });
  const {
    currentVideo,
    queue,
    videoPlayerRef,
    isShowingScore,
    errorCode,
    playNextInQueue,
    setIsShowingScore,
    setErrorCode,
    handleSkip,
    handleWatchInYT,
    broadcastPlayerStatus,
  } = usePlayer(roomId);
  const remoteUrl = new URL("remote", document.location.href);
  remoteUrl.searchParams.set("room", roomId);
  const remoteLink = remoteUrl.toString();

  return (
    <div className="flex flex-col h-screen">
      {isShowingScore ? (
        <Score callback={playNextInQueue} />
      ) : currentVideo ? (
        <>
          <StatusBar
            currentVideo={currentVideo}
            queue={queue}
            remoteLink={remoteUrl}
          />

          {errorCode !== null ? (
            <Error
              video={currentVideo}
              onSkip={handleSkip}
              onWatchInYT={handleWatchInYT}
              errorCode={errorCode}
            />
          ) : (
            <div className="flex-1 overflow-hidden">
              <Frame
                {...{
                  currentVideo,
                  videoPlayerRef,
                  setIsShowingScore,
                  setErrorCode,
                  broadcastPlayerStatus,
                }}
              />
            </div>
          )}
        </>
      ) : (
        <Home playerID={roomId} remoteLink={remoteLink} />
      )}
    </div>
  );
}
