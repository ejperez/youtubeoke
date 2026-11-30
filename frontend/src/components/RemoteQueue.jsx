import SongList from "./SongList";
import useRemoteQueue from "../hooks/useRemoteQueue";
import { emitEvent } from "../util/socket";
import {
  MdOutlinePlaylistRemove,
  MdOutlinePlayArrow,
  MdOutlineRestartAlt,
  MdOutlinePause,
} from "react-icons/md";
import { FaHeart } from "react-icons/fa";
import { createContext, useContext } from "react";
import { RemoteContext } from "./Remote";
import RemoteError from "./RemoteError";

const QueueContext = createContext(null);

function QueueListItemOptions({ video }) {
  const { addFave, isInFaves } = useContext(RemoteContext);

  return (
    <div className="flex justify-end items-center grow">
      <button type="button" className="flex justify-center items-center size-8">
        {isInFaves(video.id) ? (
          <FaHeart size={18} color="green" />
        ) : (
          <FaHeart size={18} onClick={() => addFave(video)} />
        )}
      </button>
      <button type="button" className="flex justify-center items-center size-8">
        <MdOutlinePlayArrow
          size={30}
          onClick={() => {
            emitEvent("play-video", { video });
            emitEvent("remove-from-queue", { video });
          }}
        />
      </button>
      <button type="button" className="flex justify-center items-center size-8">
        <MdOutlinePlaylistRemove
          size={30}
          onClick={() => {
            emitEvent("remove-from-queue", { video });
          }}
        />
      </button>
    </div>
  );
}

function CurrentVideoListItemOptions({ video }) {
  const { playerIsPlaying } = useContext(QueueContext);
  const { addFave, isInFaves } = useContext(RemoteContext);

  return (
    <div className="flex justify-end items-center grow">
      <button type="button" className="flex justify-center items-center size-8">
        {isInFaves(video.id) ? (
          <FaHeart size={18} color="green" />
        ) : (
          <FaHeart size={18} onClick={() => addFave(video)} />
        )}
      </button>
      <button type="button" className="flex justify-center items-center size-8">
        {playerIsPlaying ? (
          <MdOutlinePause
            size={30}
            onClick={() => {
              emitEvent("pause-current-video", { video });
            }}
          />
        ) : (
          <MdOutlinePlayArrow
            size={30}
            onClick={() => {
              emitEvent("play-current-video", { video });
            }}
          />
        )}
      </button>
      <button type="button" className="flex justify-center items-center size-8">
        <MdOutlineRestartAlt
          size={30}
          onClick={() => {
            emitEvent("restart-current-video", { video });
          }}
        />
      </button>
    </div>
  );
}

export default function RemoteQueue({ isActive }) {
  const {
    currentQueue,
    currentVideo,
    playerIsPlaying,
    isQueueLoading,
    hasError,
    handleSkip,
    handlePlayInYT,
  } = useRemoteQueue();

  return (
    <QueueContext.Provider value={{ playerIsPlaying }}>
      <div className={`px-4 text-center ${isActive ? "" : "hidden"}`}>
        {hasError ? (
          <RemoteError
            onSkip={handleSkip}
            video={currentVideo}
            onPlayInYT={handlePlayInYT}
          />
        ) : (
          <>
            {currentVideo || currentQueue.length ? (
              <>
                <div className="pb-2 text-sm font-bold">NOW PLAYING</div>

                {isQueueLoading ? (
                  <div className="my-2 h-10">Loading queue...</div>
                ) : (
                  <SongList
                    items={currentVideo ? [currentVideo] : null}
                    emptyMessage="Nothing"
                    OptionsElement={CurrentVideoListItemOptions}
                  />
                )}

                <div className="pb-2 pt-4 text-sm font-bold">IN QUEUE</div>

                {isQueueLoading ? (
                  <div className="my-2 h-10">Loading queue...</div>
                ) : (
                  <SongList
                    items={currentQueue}
                    emptyMessage="Nothing"
                    OptionsElement={QueueListItemOptions}
                  />
                )}
              </>
            ) : (
              <div className="absolute inset-0 place-self-center">
                The queue is empty.
              </div>
            )}
          </>
        )}
      </div>
    </QueueContext.Provider>
  );
}
