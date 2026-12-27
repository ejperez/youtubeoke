import SongList from "./SongList";
import useRemoteQueue from "../../hooks/useRemoteQueue";
import { emitEvent } from "../../util/socket";
import {
  MdOutlinePlaylistRemove,
  MdOutlinePlayArrow,
  MdOutlineRestartAlt,
  MdOutlinePause,
} from "react-icons/md";
import { FaHeart } from "react-icons/fa";
import { createContext, useContext } from "react";
import { RemoteContext } from "./Index";
import Error from "./Error";
import SparkleButton from "./SparkleButton";
import EmptyMessage from "./EmptyMessage";
import Loader from "./Loader";

const QueueContext = createContext(null);

function QueueListItemOptions({ video }) {
  const { addFave } = useContext(RemoteContext);
  ``;
  return (
    <div className="flex items-center justify-end gap-1 grow">
      <SparkleButton
        onClick={() => {
          addFave(video);
        }}
        children={<FaHeart size={14} />}
      />
      <SparkleButton
        onClick={() => {
          emitEvent("play-video", { video });
          emitEvent("remove-from-queue", { video });
        }}
        children={<MdOutlinePlayArrow size={24} />}
      />
      <SparkleButton
        onClick={() => {
          emitEvent("remove-from-queue", { video });
        }}
        children={<MdOutlinePlaylistRemove size={24} />}
      />
    </div>
  );
}

function CurrentVideoListItemOptions({ video }) {
  const { playerIsPlaying } = useContext(QueueContext);
  const { addFave } = useContext(RemoteContext);

  return (
    <div className="flex items-center justify-end gap-1 grow">
      <SparkleButton
        onClick={() => {
          addFave(video);
        }}
        children={<FaHeart size={14} />}
      />
      <SparkleButton
        onClick={() => {
          if (playerIsPlaying) {
            emitEvent("pause-current-video", { video });
          } else {
            emitEvent("play-current-video", { video });
          }
        }}
        children={
          playerIsPlaying ? (
            <MdOutlinePause size={20} />
          ) : (
            <MdOutlinePlayArrow size={20} />
          )
        }
      />
      <SparkleButton
        onClick={() => {
          emitEvent("restart-current-video", { video });
        }}
        children={<MdOutlineRestartAlt size={20} />}
      ></SparkleButton>
    </div>
  );
}

export default function Queue({ isActive }) {
  const {
    currentQueue,
    currentVideo,
    playerIsPlaying,
    isQueueLoading,
    errorCode,
    handleSkip,
    handlePlayInYT,
  } = useRemoteQueue();

  return (
    <QueueContext.Provider value={{ playerIsPlaying }}>
      <div className={`mt-2 text-center ${isActive ? "" : "hidden"}`}>
        {errorCode !== null ? (
          <Error
            onSkip={handleSkip}
            video={currentVideo}
            onPlayInYT={handlePlayInYT}
            errorCode={errorCode}
          />
        ) : (
          <>
            {currentVideo || currentQueue.length ? (
              <>
                <div className="pb-2 text-sm font-bold">NOW PLAYING</div>

                {isQueueLoading ? (
                  <Loader message="Loading queue..." />
                ) : !currentVideo ? (
                  <EmptyMessage message="Nothing" />
                ) : (
                  <SongList
                    items={currentVideo ? [currentVideo] : null}
                    OptionsElement={CurrentVideoListItemOptions}
                  />
                )}

                <div className="pt-4 pb-2 text-sm font-bold">IN QUEUE</div>

                {isQueueLoading ? (
                  <Loader message="Loading queue..." />
                ) : !currentQueue.length ? (
                  <EmptyMessage message="Nothing" />
                ) : (
                  <SongList
                    items={currentQueue}
                    OptionsElement={QueueListItemOptions}
                  />
                )}
              </>
            ) : (
              <EmptyMessage message="The queue is empty" centered={true} />
            )}
          </>
        )}
      </div>
    </QueueContext.Provider>
  );
}
