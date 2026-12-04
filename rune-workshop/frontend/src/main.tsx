import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CityGame } from "./pages/City";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("缺少工坊页面根节点。");

createRoot(root).render(<StrictMode><CityGame /></StrictMode>);
