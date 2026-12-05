import { StrictMode, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { CityGame } from "./pages/City";
import { ConvoyGame } from "./pages/Convoy";
import { CareerPage } from "./pages/Career";
import { CareerProvider } from "./features/career/hooks/CareerProvider";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("缺少工坊页面根节点。");

function subscribeRoute(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function Game() {
  const route = useSyncExternalStore(subscribeRoute, () => window.location.hash);
  if (route === "#convoy") return <ConvoyGame />;
  if (route === "#career") return <CareerPage />;
  return <CityGame />;
}

createRoot(root).render(<StrictMode><CareerProvider><Game /></CareerProvider></StrictMode>);
