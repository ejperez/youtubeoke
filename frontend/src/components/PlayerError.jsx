export function getYTErrorMessage(errorCode) {
  const ERROR_MESSAGES = {
    2: "Invalid video ID or parameter.",
    5: "This video cannot be played in the HTML5 player.",
    100: "Video not found. It may have been removed or set to private.",
    101: "The video owner has disabled playback on external websites.",
    150: "The video owner has disabled playback on external websites.",
  };

  return (
    ERROR_MESSAGES[errorCode] ||
    `An unknown error occurred (Code: ${errorCode}).`
  );
}

export default function PlayerError({ video, onSkip, onWatchInYT, errorCode }) {
  return (
    <div className="relative flex flex-col items-center justify-center w-full text-2xl bg-red-950 flex-1 text-center">
      <h2 className="my-4 text-4xl font-bold">Uh oh!</h2>
      <p>We can't play the song "{video.title}"</p>
      <p className="text-sm">{getYTErrorMessage(errorCode)}</p>
      <div className="flex gap-2 justify-center mt-4">
        <button
          type="button"
          className="w-52 px-4 py-2 my-4 text-2xl text-black bg-white rounded-full"
          onClick={onWatchInYT}
        >
          Watch on YouTube
        </button>
        <button
          type="button"
          className="w-52 px-4 py-2 my-4 text-2xl text-black bg-white rounded-full"
          onClick={onSkip}
        >
          Skip
        </button>
      </div>
    </div>
  );
}
