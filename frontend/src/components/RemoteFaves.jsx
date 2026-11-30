import SongList from "./SongList";
import { RemoteContext } from "./Remote";
import { useContext } from "react";
import { MdOutlinePlaylistRemove, MdOutlinePlayArrow } from "react-icons/md";
import { emitEvent } from "../util/socket";

function QueueListItemOptions({ video }) {
  const { removeFromFaves } = useContext(RemoteContext);

  return (
    <div className="flex justify-end items-center grow">
      <button
        type="button"
        className="flex items-center justify-center size-12"
      >
        <MdOutlinePlayArrow
          size={30}
          onClick={() => {
            emitEvent("add-to-queue", { video });
          }}
        />
      </button>
      <button
        type="button"
        className="flex items-center justify-center size-12"
      >
        <MdOutlinePlaylistRemove
          size={30}
          onClick={() => {
            removeFromFaves(video.id);
          }}
        />
      </button>
    </div>
  );
}

export default function RemoteFaves({ isActive }) {
  const { faves } = useContext(RemoteContext);

  return (
    <div className={`px-2 ${isActive ? "" : "hidden"}`}>
      {faves.length ? (
        <div>
          <div className="pb-2 text-sm font-bold text-center">
            YOUR FAVORITE SONGS
          </div>
          <SongList
            items={faves}
            emptyMessage="Nothing"
            OptionsElement={QueueListItemOptions}
          />
        </div>
      ) : (
        <div className="absolute inset-0 place-self-center">
          You have no favorite songs yet.
        </div>
      )}
    </div>
  );
}
