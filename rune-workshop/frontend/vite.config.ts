import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const proxy = {
  "/api/career": { target: "http://127.0.0.1:8200", rewrite: (path: string) => path.replace("/api/career", "/api") },
  "/api/convoy": { target: "http://127.0.0.1:8199", rewrite: (path: string) => path.replace("/api/convoy", "/api") },
  "/api/city": { target: "http://127.0.0.1:8197", rewrite: (path: string) => path.replace("/api/city", "/api") },
  "/api": "http://127.0.0.1:8198",
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
});
