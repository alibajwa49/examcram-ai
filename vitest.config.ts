import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  // tsconfig leaves JSX for Next.js to compile; tests need it compiled here.
  esbuild: { jsx: "automatic" },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
});
