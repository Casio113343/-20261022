import { StrictMode, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { CityGame } from "./pages/City";
import { ConvoyGame } from "./pages/Convoy";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("缺少工坊页面根节点。");

function subscribeRoute(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function Game() {
  const route = useSyncExternalStore(subscribeRoute, () => window.location.hash);
  return route === "#convoy" ? <ConvoyGame /> : <CityGame />;
}

createRoot(root).render(<StrictMode><Game /></StrictMode>);
