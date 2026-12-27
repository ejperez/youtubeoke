import SongList from "./SongList";
import { RemoteContext } from "./Index";
import { useContext } from "react";
import { MdOutlinePlaylistAdd } from "react-icons/md";
import { FaHeartBroken } from "react-icons/fa";
import { emitEvent } from "../../util/socket";
import SparkleButton from "./SparkleButton";
import EmptyMessage from "./EmptyMessage";

function QueueListItemOptions({ video }) {
  const { removeFromFaves } = useContext(RemoteContext);

  return (
    <div className="flex items-center justify-end gap-1 grow">
      <SparkleButton
        onClick={() => {
          emitEvent("add-to-queue", { video });
        }}
        children={<MdOutlinePlaylistAdd size={24} />}
      />
      <SparkleButton
        onClick={() => {
          removeFromFaves(video.id);
        }}
        children={<FaHeartBroken size={18} />}
      />
    </div>
  );
}

export default function Faves({ isActive }) {
  const { faves } = useContext(RemoteContext);

  return (
    <div className={`pt-2 ${isActive ? "" : "hidden"}`}>
      {faves.length ? (
        <SongList
          items={faves}
          emptyMessage="Nothing"
          OptionsElement={QueueListItemOptions}
        />
      ) : (
        <EmptyMessage
          message="You have no favorited songs yet"
          centered={true}
        />
      )}
    </div>
  );
}
