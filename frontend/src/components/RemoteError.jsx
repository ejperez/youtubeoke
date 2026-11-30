export default function RemoteError({ video, onSkip, onPlayInYT }) {
  return (
    <div className="absolute inset-0 place-self-center p-2 flex items-center justify-center w-full text-md bg-red-950 flex-1">
      <div className="text-center">
        <h2 className="my-4 text-2xl">Oops!</h2>
        We can't play the song "{video.title}"
        <br />
        Click "Watch on YouTube" to play it or click the "Skip" button to play
        the next song.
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
    </div>
  );
}
