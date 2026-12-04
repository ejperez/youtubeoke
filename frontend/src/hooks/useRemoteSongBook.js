import { useState, useEffect } from "react";
import { BACKEND_URL } from "../util/config";

const BACKEND_API = BACKEND_URL + "/api/songs";
const PER_PAGE = 10;

export default function useRemoteSongBook() {
  const [currentPage, setCurrentPage] = useState(1);
  const [currentSearch, setCurrentSearch] = useState("");
  const [songs, setSongs] = useState([]);
  const [maxPages, setMaxPages] = useState(1);

  useEffect(() => {
    getSongs();
  }, [currentPage, currentSearch]);

  const getSongs = async () => {
    const paramsObj = {
      per_page: PER_PAGE,
      page: currentPage,
      search: currentSearch,
    };
    const queryString = new URLSearchParams(paramsObj).toString();
    const response = await fetch(`${BACKEND_API}?${queryString}`);
    const result = await response.json();

    setSongs(result.data);
    setMaxPages(result.max_pages);
  };

  return {
    getSongs,
    songs,
    maxPages,
    currentPage,
    setCurrentPage,
    currentSearch,
    setCurrentSearch,
  };
}
