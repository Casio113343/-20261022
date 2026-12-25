import { defineConfig, type Plugin } from "vite"
import tailwindcss from "@tailwindcss/vite"

// 离线样机只分发一页，内联本次构建的样式、脚本和对应许可说明。
function offlinePage(): Plugin {
  return {
    name: "offline-interaction",
    enforce: "post",
    generateBundle(_, files) {
      const entry = files["index.html"]
      const js = Object.values(files).find(file => file.type === "chunk" && file.isEntry)
      const css = Object.values(files).find(file => file.type === "asset" && file.fileName.endsWith(".css"))
      if (entry?.type !== "asset" || js?.type !== "chunk" || css?.type !== "asset") {
        throw new Error("未找到独立页面资源")
      }
      const source = String(entry.source).trim()
        .replace(/^[ \t]*<script [^>]*src="[^"]+"[^>]*><\/script>/m, "")
        .replace(/<link [^>]*href="[^"]+\.css"[^>]*>/, () => "<style>" + css.source + "</style>")
        .replace("</body>", () => "<script type=\"module\">" + js.code.replaceAll("</script", "<\\/script") + "</script></body>")
      this.emitFile({ type: "asset", fileName: "零点证词-交互样机.html", source })
    },
  }
}
export default defineConfig({
  plugins: [tailwindcss(), offlinePage()],
  server: {proxy:{"/api":"http://127.0.0.1:8216"}},
  build: { assetsInlineLimit:5000000, modulePreload: false, target: "es2022" },
})
