import { useState, useEffect, useRef } from "react";
import {
  MdDownload,
  MdDownloadDone,
  MdOutlinePlaylistAdd,
  MdOutlineDownloading,
  MdOutlinePlaylistAddCheck,
} from "react-icons/md";
import useRemoteSearch from "../../hooks/useRemoteSearch";
import ErrorComponent from "./ErrorComponent";
import SongList from "./SongList";
import useRemoteDownloads from "../../hooks/useRemoteDownloads";
import useRuntimeConfig from "../../util/useRuntimeConfig";
import { emitEvent } from "../../util/socket";
import SparkleButton from "./SparkleButton";
import EmptyMessage from "./EmptyMessage";
import Loader from "./Loader";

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
    <div className="flex items-center justify-end gap-1 grow">
      {downloadError && (
        <ErrorComponent className="mt-2" message={downloadError} />
      )}
      {video.isDownloaded && isClicked ? (
        <div className="flex items-center justify-center size-8">
          <MdOutlinePlaylistAddCheck size={24} />
        </div>
      ) : latestDownloadedId === video.id && isClicked ? (
        <div className="flex items-center justify-center size-8">
          <MdDownloadDone size={24} />
        </div>
      ) : isClicked ? (
        <div className="flex items-center justify-center size-8">
          <MdOutlineDownloading size={24} color="orange" />
        </div>
      ) : (
        <>
          <SparkleButton
            onClick={() => {
              handleClick(true);
            }}
            children={<MdOutlinePlaylistAdd size={24} />}
          />

          {!video.isDownloaded && (
            <SparkleButton
              onClick={() => {
                handleClick();
              }}
              children={<MdDownload size={24} />}
            />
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
        children={<MdOutlinePlaylistAdd size={24} />}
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
        className="w-full p-2 text-black bg-white rounded-lg outline-none"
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
      <div className="mt-2">
        <div className="pb-2 text-sm font-bold text-center">
          RECOMMENDED CHANNELS
        </div>
        <div className="grid grid-cols-2 gap-1 px-1">
          {recommendedChannels.map((channel) => (
            <button
              key={channel}
              type="button"
              className="p-2 text-left truncate border-b rounded-lg bg-black/50 border-white/80"
              onClick={() => {
                onClick(channel);
                input.value = channel;
              }}
            >
              🎤 {channel}
            </button>
          ))}
        </div>
      </div>
    )
  );
}

export default function Search({ isActive }) {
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
    <div className={`flex flex-col ${isActive ? "" : "hidden"}`}>
      <SearchForm {...{ setSearchTerm, searchInputRef }} />

      {searchTerm === "" ? (
        <RecommendedChannels
          onClick={setSearchTerm}
          input={searchInputRef.current}
        />
      ) : error ? (
        <ErrorComponent className="mt-2" message={error} />
      ) : isLoadingSearch ? (
        <Loader message={"Loading results..."} centered={true} />
      ) : items.length === 0 ? (
        <EmptyMessage message="No search results" centered={true} />
      ) : (
        <>
          <SongList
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

          <div className="mx-2 mt-2 mb-14">
            {hasNextPage && !isLoadingMore && (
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

            {error && <ErrorComponent className="mt-2" message={error} />}
          </div>
        </>
      )}
    </div>
  );
}
