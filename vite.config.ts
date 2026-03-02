import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import electron from "vite-plugin-electron/simple";
import { resolve } from "path";

export default defineConfig({
  plugins: [
    react(),

    /**
     * vite-plugin-electron/simple
     *
     * v0.28.x からは /simple サブパスの使用が推奨されている。
     * main と preload を個別に設定し、CJS形式で自動出力する。
     * vite-plugin-electron-renderer は不要（/simple が内包している）。
     */
    electron({
      main: {
        // Electronメインプロセスのエントリーポイント
        entry: "src/main/index.ts",
        vite: {
          build: {
            // package.json の "main": "dist/main/index.js" に合わせる
            outDir: "dist/main",
          },
        },
      },
      preload: {
        // Preloadスクリプトのエントリーポイント
        input: "src/preload/index.ts",
        vite: {
          build: {
            outDir: "dist/preload",
          },
        },
      },
      // Renderer プロセスで Node.js API を使えるようにする
      renderer: {},
    }),
  ],
  resolve: {
    alias: {
      "@renderer": resolve(__dirname, "src/renderer"),
      "@tools": resolve(__dirname, "src/tools"),
      "@main": resolve(__dirname, "src/main"),
      "@preload": resolve(__dirname, "src/preload"),
    },
  },
  build: {
    outDir: "dist/renderer",
  },
});
