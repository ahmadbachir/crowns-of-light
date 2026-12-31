import { defineConfig } from "vite";
import { copyFileSync } from "node:fs";
export default defineConfig({
  publicDir: false,
  plugins: [
    {
      name: "preview-headers",
      writeBundle() {
        copyFileSync("_headers", "dist/_headers");
      },
    },
  ],
});
