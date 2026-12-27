import { useState } from "react";
import {
  MdOutlinePlaylistAdd,
  MdOutlinePlaylistAddCheck,
} from "react-icons/md";
import useRemoteSongBook from "../../hooks/useRemoteSongBook";
import SongList from "./SongList";
import { emitEvent } from "../../util/socket";
import ErrorComponent from "./ErrorComponent";
import useRuntimeConfig from "../../util/useRuntimeConfig";
import SparkleButton from "./SparkleButton";

function SongListItemOptions({ video }) {
  const [isClicked, setIsClicked] = useState(false);
  const { noDownloads } = useRuntimeConfig();

  return (
    <div className="flex items-center justify-end grow">
      <SparkleButton
        onClick={() => {
          emitEvent(noDownloads ? "add-to-queue" : "request-add-to-queue", {
            video,
          });
          setIsClicked(true);
        }}
        children={
          <MdOutlinePlaylistAdd
            size={28}
            onClick={() => {
              emitEvent(noDownloads ? "add-to-queue" : "request-add-to-queue", {
                video,
              });
              setIsClicked(true);
            }}
          />
        }
        onClickChildren={
          <MdOutlinePlaylistAddCheck className="w-10" size={28} color="green" />
        }
      />
    </div>
  );
}

function SearchForm({ setCurrentSearch }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    setCurrentSearch(data.search);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="fixed left-0 w-full p-2 bottom-14 z-2"
    >
      <input
        name="search"
        className="w-full p-2 text-black bg-white rounded-lg outline-none"
        type="search"
        placeholder="Search title, artist or channel name"
      />
    </form>
  );
}

export default function SongBook({ isActive }) {
  const {
    songs,
    currentSearch,
    setCurrentSearch,
    hasNextPage,
    loadMoreHandler,
    isLoadingMore,
    isLoading,
    error,
  } = useRemoteSongBook();

  return (
    <div className={`flex flex-col ${isActive ? "" : "hidden"}`}>
      <div className="flex gap-2">
        <SearchForm {...{ setCurrentSearch }} />
      </div>

      {error && songs.length === 0 ? (
        <ErrorComponent className="mt-2" message={error.message} />
      ) : isLoading ? (
        <div className="h-10 my-2" role="status">
          Loading songs...
        </div>
      ) : (currentSearch !== "" && songs.length === 0) || songs.length ? (
        <SongList
          items={songs}
          OptionsElement={SongListItemOptions}
          emptyMessage="No results"
        />
      ) : (
        <div className="absolute inset-0 place-self-center">
          No songs in the library yet
        </div>
      )}

      <div className="mx-2 mt-2 mb-16">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-center space-x-2">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse [animation-duration:800ms]"></div>
            <div className="h-3 w-3 rounded-full bg-white animate-pulse [animation-delay:150ms] [animation-duration:800ms]"></div>
            <div className="h-3 w-3 rounded-full bg-white animate-pulse [animation-delay:300ms] [animation-duration:800ms]"></div>
          </div>
          <p className="text-center">Loading songs...</p>
        </div>

        {!isLoading && hasNextPage && !isLoadingMore && (
          <button
            className="w-full p-2 border rounded-lg border-white/80 bg-black/60"
            type="button"
            onClick={loadMoreHandler}
          >
            Load more
          </button>
        )}

        {isLoadingMore && (
          <div className="h-10 my-2" role="status">
            Loading more...
          </div>
        )}
        {error && songs.length > 0 && (
          <ErrorComponent className="mt-2" message={error.message} />
        )}
      </div>
    </div>
  );
}
