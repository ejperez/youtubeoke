import SongList from "./SongList";
import { RemoteContext } from "./Remote";
import { useContext } from "react";
import { MdOutlinePlaylistAdd } from "react-icons/md";
import { FaHeartBroken } from "react-icons/fa";
import { emitEvent } from "../util/socket";
import SparkleButton from "./SparkleButton";

function QueueListItemOptions({ video }) {
  const { removeFromFaves } = useContext(RemoteContext);

  return (
    <div className="flex justify-end items-center grow">
      <SparkleButton
        onClick={() => {
          emitEvent("add-to-queue", { video });
        }}
        children={<MdOutlinePlaylistAdd size={30} />}
        onClickChildren={<MdOutlinePlaylistAdd size={30} color="green" />}
      />
      <button
        type="button"
        className="flex items-center justify-center size-12"
      >
        <FaHeartBroken
          size={22}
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
