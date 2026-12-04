import { useState, useEffect, useRef } from "react";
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
import SparkleButton from "./SparkleButton";

function SearchListItemOptions({ video }) {
  const { download, downloadError, latestDownloadedId, latestFailedId } =
    useRemoteDownloads();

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
      try {
        await download(video.id, addToQueue);
      } catch {
        return;
      }
    }

    setIsClicked(true);
  };

  return (
    <div className="flex justify-end items-center grow">
      {downloadError && (
        <ErrorComponent className="mt-2" message={downloadError} />
      )}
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
  return (
    <div className="flex justify-end items-center grow">
      <SparkleButton
        onClick={() => {
          emitEvent("add-to-queue", {
            video: {
              id: video.id,
              channelTitle: video.channelTitle,
              title: video.title,
            },
          });
        }}
        children={<MdOutlinePlaylistAdd size={30} />}
        onClickChildren={<MdOutlinePlaylistAddCheck size={32} color="green" />}
      />
    </div>
  );
}

function SearchForm({ setSearchTerm, searchInputRef }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    setSearchTerm(data.search === "" ? "" : data.search + " karaoke");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full fixed bottom-14 left-0 p-2 z-2"
    >
      <input
        name="search"
        ref={searchInputRef}
        className="bg-white text-black w-full rounded-2xl p-2 outline-none"
        type="search"
        placeholder="Search title, artist or channel name..."
      />
    </form>
  );
}

export default function RemoteSearch({ isActive }) {
  const { noDownloads } = useRuntimeConfig();
  const searchInputRef = useRef(null);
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

  useEffect(() => {
    if (
      isActive &&
      searchInputRef.current &&
      searchInputRef.current.value === ""
    ) {
      searchInputRef.current.focus?.();
    }
  }, [isActive]);

  return (
    <div
      className={`px-2 mb-27 ${isActive ? "" : "hidden"} ${searchTerm === "" ? "absolute inset-0 place-self-center w-full" : ""}`}
    >
      <SearchForm searchInputRef={searchInputRef} {...{ setSearchTerm }} />
      <div className="mt-2">
        {searchTerm === "" ? (
          <></>
        ) : items.length === 0 && error ? (
          <ErrorComponent className="mt-2" message={error} />
        ) : items.length === 0 && !isLoadingMore && !isLoadingSearch ? (
          <div className="pb-2 text-sm font-bold text-center">NO RESULTS</div>
        ) : isLoadingSearch ? (
          <div className="my-2 h-10">Loading results...</div>
        ) : (
          <>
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
