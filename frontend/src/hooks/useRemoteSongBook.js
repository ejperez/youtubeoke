import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { BACKEND_URL } from "../util/config";
import { fetchJson } from "../util/api";

const BACKEND_API = BACKEND_URL + "/api/songs";
const PER_PAGE = 10;

export default function useRemoteSongBook() {
  const [currentSearch, setCurrentSearch] = useState("");
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage = false,
    isFetching,
    isFetchingNextPage,
    isPending,
  } = useInfiniteQuery({
    queryKey: ["remoteSongBook", currentSearch],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        per_page: PER_PAGE,
        page: pageParam,
        search: currentSearch,
      });
      return fetchJson(`${BACKEND_API}?${params}`, { signal });
    },
    getNextPageParam: (lastPage, pages) =>
      pages.length < lastPage.max_pages ? pages.length + 1 : undefined,
  });

  const loadMoreHandler = async () => {
    const result = await fetchNextPage();
    if (!result.isError) {
      setTimeout(() => {
        window.scrollBy({
          left: 0,
          top: window.innerHeight - 100,
          behavior: "smooth",
        });
      }, 50);
    }
  };

  return {
    songs: data?.pages.flatMap((page) => page.data) ?? [],
    currentSearch,
    setCurrentSearch,
    hasNextPage,
    loadMoreHandler,
    isLoadingMore: isFetchingNextPage,
    isLoading: isPending || (isFetching && !isFetchingNextPage),
    error,
  };
}
