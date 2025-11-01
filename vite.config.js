import { defineConfig } from "vite";

export default defineConfig({
  esbuild: {
    jsxFactory: "createElement",
    jsxFragment: "createFragment",
  },
  resolve: {
    alias: {
      "~": "/src",
    },
  },
  root: ".", // đảm bảo Vite hiểu root là folder hiện tại
});
