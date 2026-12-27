import { cn } from "../../util/util";

export default function Loader({ message, centered = false }) {
  return (
    <div
      className={cn("flex flex-col gap-2", {
        "absolute inset-0 place-self-center": centered,
      })}
    >
      <div className="flex items-center justify-center space-x-2">
        <div className="w-3 h-3 bg-white rounded-full animate-pulse [animation-duration:800ms]"></div>
        <div className="h-3 w-3 rounded-full bg-white animate-pulse [animation-delay:150ms] [animation-duration:800ms]"></div>
        <div className="h-3 w-3 rounded-full bg-white animate-pulse [animation-delay:300ms] [animation-duration:800ms]"></div>
      </div>
      <p className="text-center">{message}</p>
    </div>
  );
}
