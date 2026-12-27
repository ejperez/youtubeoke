import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import Index from "./components/Remote/Index.jsx";
import { RuntimeConfigProvider } from "./util/RuntimeConfig";
import queryClient from "./util/queryClient";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RuntimeConfigProvider>
        <Index />
      </RuntimeConfigProvider>
    </QueryClientProvider>
  </StrictMode>,
);
