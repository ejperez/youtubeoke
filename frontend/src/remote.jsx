import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import Remote from "./components/Remote";
import { RuntimeConfigProvider } from "./util/RuntimeConfig";
import queryClient from "./util/queryClient";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RuntimeConfigProvider>
        <Remote />
      </RuntimeConfigProvider>
    </QueryClientProvider>
  </StrictMode>,
);
