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
    <div className="flex items-center justify-end grow">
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
    <div className="flex items-center justify-end grow">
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
      className="fixed left-0 w-full p-2 bottom-14 z-2"
    >
      <input
        name="search"
        ref={searchInputRef}
        className="w-full p-2 text-black bg-white outline-none rounded-2xl"
        type="search"
        placeholder="Search title, artist or channel name..."
      />
    </form>
  );
}

function RecommendedChannels({ onClick, input }) {
  const { recommendedChannels: recommendedChannelsRaw } = useRuntimeConfig();
  const recommendedChannels = recommendedChannelsRaw
    .split(",")
    .sort((a, b) => a.localeCompare(b));

  return (
    recommendedChannels.length > 0 && (
      <div>
        <p className="mb-4 font-bold text-center text-lg/loose">
          Recommended Channels 🎤
        </p>
        <div className="grid grid-cols-2 gap-3">
          {recommendedChannels.map((channel) => (
            <button
              type="button"
              className="p-2 truncate border-b rounded-2xl bg-black/60 border-white/50"
              onClick={() => {
                onClick(channel);
                input.value = channel;
              }}
            >
              {channel}
            </button>
          ))}
        </div>
      </div>
    )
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

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [searchTerm]);

  return (
    <div className={`px-2 mb-27 ${isActive ? "" : "hidden"}`}>
      <SearchForm searchInputRef={searchInputRef} {...{ setSearchTerm }} />
      <div className="mt-2">
        {searchTerm === "" ? (
          <div>
            <RecommendedChannels
              onClick={setSearchTerm}
              input={searchInputRef.current}
            />
          </div>
        ) : items.length === 0 && error ? (
          <ErrorComponent className="mt-2" message={error} />
        ) : items.length === 0 && !isLoadingMore && !isLoadingSearch ? (
          <div className="pb-2 text-sm font-bold text-center">NO RESULTS</div>
        ) : isLoadingSearch ? (
          <div className="h-10 my-2">Loading results...</div>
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
                className="w-full p-2 my-2 bg-black/60 rounded-2xl"
                type="button"
                onClick={loadMoreHandler}
                disabled={isLoadingMore}
              >
                Load more
              </button>
            )}

            {isLoadingMore && <div className="h-10 my-2">Loading more...</div>}

            {error && <ErrorComponent className="mt-2" message={error} />}
          </>
        )}
      </div>
    </div>
  );
}
