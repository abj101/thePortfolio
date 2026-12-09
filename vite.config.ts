import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// GitHub Pages serves the build from /thePortfolio/; dev stays at /.
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: command === "build" || isPreview ? "/thePortfolio/" : "/",
}));
