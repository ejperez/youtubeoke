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
import Loader from "./Loader";
import EmptyMessage from "./EmptyMessage";

function SongListItemOptions({ video }) {
  const { noDownloads } = useRuntimeConfig();

  return (
    <div className="flex items-center justify-end grow">
      <SparkleButton
        onClick={() => {
          emitEvent(noDownloads ? "add-to-queue" : "request-add-to-queue", {
            video,
          });
        }}
        children={<MdOutlinePlaylistAdd size={24} />}
        onClickChildren={
          <MdOutlinePlaylistAddCheck className="w-10" size={24} />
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
      <SearchForm {...{ setCurrentSearch }} />

      {error ? (
        <ErrorComponent className="mt-2" message={error.message} />
      ) : isLoading ? (
        <Loader message={"Loading songs..."} centered={true} />
      ) : currentSearch === "" && songs.length === 0 ? (
        <EmptyMessage message="No songs in the library yet" centered={true} />
      ) : songs.length === 0 ? (
        <EmptyMessage message="No results" centered={true} />
      ) : (
        <>
          <SongList items={songs} OptionsElement={SongListItemOptions} />

          <div className="mx-2 mt-2 mb-14">
            {!isLoading && hasNextPage && !isLoadingMore && (
              <button
                className="w-full p-2 mb-2 border rounded-lg border-white/80 bg-black/60"
                type="button"
                onClick={loadMoreHandler}
                disabled={isLoadingMore}
              >
                Load more
              </button>
            )}

            {isLoadingMore && <Loader message={"Loading more"} />}

            {error && (
              <ErrorComponent className="mt-2" message={error.message} />
            )}
          </div>
        </>
      )}
    </div>
  );
}
