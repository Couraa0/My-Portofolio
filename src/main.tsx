import "@/lib/silence";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { applyStudioAccentToDom, readStoredStudioAccent } from "@/lib/studioAccent";
import App from "./App.tsx";
import "./index.css";
import "./i18n";

applyStudioAccentToDom(readStoredStudioAccent());

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
