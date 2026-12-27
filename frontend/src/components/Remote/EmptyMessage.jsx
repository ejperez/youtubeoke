import { MdMusicOff } from "react-icons/md";
import { cn } from "../../util/util";

export default function EmptyMessage({ message, centered = false }) {
  return (
    <div
      className={cn("flex flex-col items-center p-1", {
        "absolute inset-0 place-self-center": centered,
      })}
    >
      <MdMusicOff size={30} />
      <p>{message}</p>
    </div>
  );
}
