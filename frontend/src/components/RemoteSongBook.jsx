import { useState } from "react";
import {
  MdChevronLeft,
  MdChevronRight,
  MdOutlinePlaylistAdd,
  MdOutlinePlaylistAddCheck,
} from "react-icons/md";
import useRemoteSongBook from "../hooks/useRemoteSongBook";
import SongList from "./SongList";
import { emitEvent } from "../util/socket";

function SongListItemOptions({ video }) {
  const [isClicked, setIsClicked] = useState(false);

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
              emitEvent("request-add-to-queue", { video });
              setIsClicked(true);
            }}
          />
        )}
      </button>
    </div>
  );
}

function SearchForm({ setCurrentSearch, setCurrentPage }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    setCurrentSearch(data.search);
    setCurrentPage(1);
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

function Pagination({ currentPage, setCurrentPage, maxPages }) {
  const handlePrevious = () => {
    setCurrentPage((page) => page - 1);
    setTimeout(() => {
      window.scrollTo({
        left: 0,
        top: 0,
        behavior: "smooth",
      });
    }, 100);
  };

  const handleNext = () => {
    setCurrentPage((page) => page + 1);
    setTimeout(() => {
      window.scrollTo({
        left: 0,
        top: 0,
        behavior: "smooth",
      });
    }, 100);
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        disabled={currentPage === 1}
        onClick={handlePrevious}
        type="button"
        className="px-1 flex justify-center items-center rounded-2xl bg-white/30 py-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <MdChevronLeft size={20} /> Previous page
      </button>
      <button
        disabled={currentPage === maxPages}
        onClick={handleNext}
        type="button"
        className="px-1 flex justify-center items-center rounded-2xl bg-white/30 py-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Next page <MdChevronRight size={20} />
      </button>
    </div>
  );
}

export default function RemoteSongBook({ isActive }) {
  const {
    getSongs,
    songs,
    maxPages,
    currentPage,
    setCurrentPage,
    currentSearch,
    setCurrentSearch,
  } = useRemoteSongBook();

  return (
    <div className={`flex flex-col gap-2 px-2 ${isActive ? "" : "hidden"}`}>
      <div className="flex gap-2">
        <SearchForm
          {...{
            getSongs,
            currentSearch,
            setCurrentSearch,
            setCurrentPage,
          }}
        />
      </div>

      {(currentSearch !== "" && songs.length === 0) || songs.length ? (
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
      <Pagination {...{ getSongs, currentPage, setCurrentPage, maxPages }} />
    </div>
  );
}
