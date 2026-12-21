import { useState } from "react";
import {
  MdOutlinePlaylistAdd,
  MdOutlinePlaylistAddCheck,
} from "react-icons/md";
import useRemoteSongBook from "../hooks/useRemoteSongBook";
import SongList from "./SongList";
import { emitEvent } from "../util/socket";
import ErrorComponent from "./ErrorComponent";
import useRuntimeConfig from "../util/useRuntimeConfig";

function SongListItemOptions({ video }) {
  const [isClicked, setIsClicked] = useState(false);
  const { noDownloads } = useRuntimeConfig();

  return (
    <div className="flex justify-end items-center grow">
      <button
        type="button"
        disabled={isClicked}
        className="flex items-center justify-center size-12"
      >
        {isClicked ? (
          <MdOutlinePlaylistAddCheck className="w-10" size={30} color="green" />
        ) : (
          <MdOutlinePlaylistAdd
            size={30}
            onClick={() => {
              emitEvent(noDownloads ? "add-to-queue" : "request-add-to-queue", {
                video,
              });
              setIsClicked(true);
            }}
          />
        )}
      </button>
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
      className="w-full fixed bottom-14 left-0 p-2 z-2"
    >
      <input
        name="search"
        className="bg-white text-black w-full rounded-2xl p-2 outline-none"
        type="search"
        placeholder="Search title, artist or channel name"
      />
    </form>
  );
}

export default function RemoteSongBook({ isActive }) {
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
    <div
      className={`mb-27 flex flex-col gap-2 px-2 ${isActive ? "" : "hidden"}`}
    >
      <div className="flex gap-2">
        <SearchForm {...{ setCurrentSearch }} />
      </div>

      {error && songs.length === 0 ? (
        <ErrorComponent className="mt-2" message={error.message} />
      ) : isLoading ? (
        <div className="my-2 h-10" role="status">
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
      {!isLoading && hasNextPage && !isLoadingMore && (
        <button
          className="w-full p-2 bg-black/60 my-2 rounded-2xl"
          type="button"
          onClick={loadMoreHandler}
        >
          Load more
        </button>
      )}
      {isLoadingMore && (
        <div className="my-2 h-10" role="status">
          Loading more...
        </div>
      )}
      {error && songs.length > 0 && (
        <ErrorComponent className="mt-2" message={error.message} />
      )}
    </div>
  );
}
