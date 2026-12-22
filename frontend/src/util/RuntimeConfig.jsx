import { useQuery } from "@tanstack/react-query";
import { BACKEND_URL } from "./config";
import { RuntimeConfigContext } from "./runtimeConfigContext";
import { fetchJson } from "./api";

export function RuntimeConfigProvider({ children }) {
  const {
    data: config,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ["runtimeConfig"],
    queryFn: async ({ signal }) => {
      const data = await fetchJson(
        `${BACKEND_URL}/api/config`,
        { signal },
        "Configuration request failed",
      );
      if (typeof data.noDownloads !== "boolean") {
        throw new Error("The server returned invalid runtime configuration.");
      }
      return {
        noDownloads: data.noDownloads,
        recommendedChannels: data.recommendedChannels,
      };
    },
    retry: false,
  });

  if (error) {
    return (
      <div className="p-4" role="alert">
        <p>Unable to load app configuration: {error.message}</p>
        <button
          className="mt-2 rounded border px-3 py-1"
          type="button"
          onClick={() => refetch()}
        >
          Retry
        </button>
      </div>
    );
  }

  if (isPending || !config) {
    return (
      <div className="p-4" role="status">
        Loading app configuration...
      </div>
    );
  }

  return (
    <RuntimeConfigContext.Provider value={config}>
      {children}
    </RuntimeConfigContext.Provider>
  );
}
