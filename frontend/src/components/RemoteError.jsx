import { getYTErrorMessage } from "./PlayerError";

export default function RemoteError({ video, onSkip, onPlayInYT, errorCode }) {
  return (
    <div className="absolute inset-0 place-self-center p-2 flex flex-col text-center items-center justify-center w-full text-md bg-red-950 flex-1 h-full">
      <h2 className="my-4 text-3xl font-bold">Uh oh!</h2>
      <p>We can't play the song "{video.title}"</p>
      <p className="text-xs">{getYTErrorMessage(errorCode)}</p>
      <div className="flex flex-col justify-center items-center gap-2 mt-4">
        <button
          type="button"
          className="w-48 px-4 py-2 text-black bg-white rounded-full"
          onClick={onPlayInYT}
        >
          Watch on YouTube
        </button>
        <button
          type="button"
          className="w-48 px-4 py-2 text-black bg-white rounded-full"
          onClick={onSkip}
        >
          Skip
        </button>
      </div>
    </div>
  );
}
