import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import Player from "./components/Player";
import { RuntimeConfigProvider } from "./util/RuntimeConfig";
import queryClient from "./util/queryClient";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RuntimeConfigProvider>
        <Player />
      </RuntimeConfigProvider>
    </QueryClientProvider>
  </StrictMode>,
);
