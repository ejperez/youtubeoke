import { cn } from "../util/util";
import { MdMenuBook } from "react-icons/md";
import { FaYoutube, FaListUl, FaHeart } from "react-icons/fa";
import { MdOutlineQrCode } from "react-icons/md";

const viewIcons = {
  Faves: <FaHeart size={16} />,
  "Song Book": <MdMenuBook size={20} />,
  Search: <FaYoutube size={20} />,
  Queue: <FaListUl size={16} />,
  QR: <MdOutlineQrCode size={16} />,
};

export default function RemoteNav({ currentView, setCurrentView, views }) {
  return (
    <div className="flex fixed bottom-0 z-1 w-full bg-black/30 p-6 backdrop-blur-md py-1 px-2 gap-4 justify-center pb-[env(safe-area-inset-bottom)] rounded-t-2xl round-tr-2xl">
      {views.map((view) => (
        <button
          key={view}
          type="button"
          onClick={() => setCurrentView(view)}
          title="Click to see favorites"
          className={cn(
            "p-1 w-12 rounded-md flex flex-col justify-center items-center gap-1 text-xs",
            {
              "bg-white/80 text-black ": currentView === view,
            },
          )}
        >
          <div>{viewIcons[view]}</div>
          <div>{view}</div>
        </button>
      ))}
    </div>
  );
}
