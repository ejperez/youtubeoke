import { useState, useEffect } from "react";
import {
  MdDownload,
  MdDownloadDone,
  MdOutlinePlaylistAdd,
  MdOutlineDownloading,
  MdOutlinePlaylistAddCheck,
} from "react-icons/md";
import useRemoteSearch from "../hooks/useRemoteSearch";
import ErrorComponent from "./ErrorComponent";
import SearchList from "./SearchList";
import useRemoteDownloads from "../hooks/useRemoteDownloads";
import useRuntimeConfig from "../util/useRuntimeConfig";
import { emitEvent } from "../util/socket";

function SearchListItemOptions({ video }) {
  const { download, latestDownloadedId, latestFailedId } = useRemoteDownloads();

  const [isClicked, setIsClicked] = useState(false);

  useEffect(() => {
    if (latestFailedId === video.id) {
      setIsClicked(false);
    }
  }, [latestFailedId]);

  const handleClick = async (addToQueue = false) => {
    if (video.isDownloaded) {
      emitEvent("request-add-to-queue", { video });
    } else {
      await download(video.id, addToQueue);
    }

    setIsClicked(true);
  };

  return (
    <div className="flex justify-end items-center grow">
      {video.isDownloaded && isClicked ? (
        <div className="flex items-center justify-center size-12">
          <MdOutlinePlaylistAddCheck size={30} color="green" />
        </div>
      ) : latestDownloadedId === video.id && isClicked ? (
        <div className="flex items-center justify-center size-12">
          <MdDownloadDone size={30} color="green" />
        </div>
      ) : isClicked ? (
        <div className="flex items-center justify-center size-12">
          <MdOutlineDownloading size={30} color="orange" />
        </div>
      ) : (
        <>
          <button
            type="button"
            className="flex items-center justify-center size-12"
            onClick={() => {
              handleClick(true);
            }}
          >
            <MdOutlinePlaylistAdd size={30} />
          </button>

          {!video.isDownloaded && (
            <button
              type="button"
              className="flex items-center justify-center size-12"
              onClick={() => {
                handleClick();
              }}
            >
              <MdDownload size={30} />
            </button>
          )}
        </>
      )}
    </div>
  );
}

function SearchListingItemNoDownloadOptions({ video }) {
  const [isClicked, setIsClicked] = useState(false);

  useEffect(() => {
    if (isClicked) {
      setTimeout(() => {
        setIsClicked(false);
      }, 1000);
    }
  }, [isClicked, setIsClicked]);

  return (
    <div className="flex justify-end items-center grow">
      {isClicked ? (
        <div className="flex items-center justify-center size-12">
          <MdOutlinePlaylistAddCheck size={32} color="green" />
        </div>
      ) : (
        <button
          type="button"
          className="flex items-center justify-center size-12"
          onClick={() => {
            setIsClicked(true);
            emitEvent("add-to-queue", {
              video: {
                id: video.id,
                isYT: true,
                channelName: video.channel,
                title: video.title,
              },
            });
          }}
        >
          <MdOutlinePlaylistAdd size={30} />
        </button>
      )}
    </div>
  );
}

function SearchForm({ setSearchTerm }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    setSearchTerm(data.search === "" ? "karaoke" : data.search + " karaoke");
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <input
        name="search"
        className="bg-white text-black w-full rounded-2xl p-2"
        type="search"
        placeholder="Search title, artist or channel name"
      />
    </form>
  );
}

export default function RemoteSearch({ isActive }) {
  const { noDownloads } = useRuntimeConfig();
  const {
    items,
    hasNextPage,
    isLoadingMore,
    isLoadingSearch,
    error,
    searchTerm,
    setSearchTerm,
    loadMoreHandler,
  } = useRemoteSearch();

  return (
    <div className={`px-2 ${isActive ? "" : "hidden"}`}>
      <SearchForm {...{ setSearchTerm }} />
      <div className="mt-2">
        {items.length === 0 && !isLoadingMore && !isLoadingSearch ? (
          <div className="pb-2 text-sm font-bold text-center">NO RESULTS</div>
        ) : isLoadingSearch ? (
          <div className="my-2 h-10">Loading results...</div>
        ) : (
          <>
            <div className="pb-2 text-sm font-bold text-center">
              {searchTerm === "karaoke"
                ? "RECOMMENDED SONGS"
                : `SEARCH RESULTS FOR "${searchTerm.replace(" karaoke", "")}"`}
            </div>

            <SearchList
              items={items.filter(
                (obj, index, self) =>
                  index === self.findIndex((o) => o.id === obj.id),
              )}
              OptionsElement={
                noDownloads
                  ? SearchListingItemNoDownloadOptions
                  : SearchListItemOptions
              }
            />

            {hasNextPage && !isLoadingMore && (
              <button
                className="w-full p-2 bg-black/60 my-2 rounded-2xl"
                type="button"
                onClick={loadMoreHandler}
                disabled={isLoadingMore}
              >
                Load more
              </button>
            )}

            {isLoadingMore && <div className="my-2 h-10">Loading more...</div>}

            {error && <ErrorComponent className="mt-2" message={error} />}
          </>
        )}
      </div>
    </div>
  );
}
