import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { BACKEND_URL } from "../util/config";
import { fetchJson } from "../util/api";

const BACKEND_API = BACKEND_URL + "/api/search";

const decodeEntity = (inputStr) => {
  var textarea = document.createElement("textarea");
  textarea.innerHTML = inputStr;
  return textarea.value;
};

const processResponse = (data) => ({
  items: data.items.map((item) => ({
    ...item,
    title: decodeEntity(item.title),
  })),
  nextPage: data.nextPage,
});

export default function useRemoteSearch() {
  const [searchTerm, setSearchTerm] = useState("");
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage = false,
    isFetching,
    isFetchingNextPage,
    isPending,
  } = useInfiniteQuery({
    queryKey: ["remoteSearch", searchTerm],
    enabled: searchTerm !== "",
    initialPageParam: null,
    queryFn: async ({ pageParam, signal }) => {
      const pagePath = pageParam
        ? `/${encodeURIComponent(pageParam)}`
        : "";
      const response = await fetchJson(
        `${BACKEND_API}/${encodeURIComponent(searchTerm)}${pagePath}`,
        { signal },
      );
      return processResponse(response);
    },
    getNextPageParam: (lastPage) => lastPage.nextPage || undefined,
  });

  const loadMoreHandler = async () => {
    const result = await fetchNextPage();
    if (!result.isError) {
      // Scroll to new items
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
    loadMoreHandler,
    items: data?.pages.flatMap((page) => page.items) ?? [],
    hasNextPage,
    isLoadingMore: isFetchingNextPage,
    isLoadingSearch: isPending || (isFetching && !isFetchingNextPage),
    error: error?.message ?? null,
    searchTerm,
    setSearchTerm,
  };
}
