import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      sass: {
        additionalData: '@use "@/variables" as *\n',
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    clearMocks: true,

    coverage: {
      provider: "v8",
      include: ["src/features/**/*.{ts,tsx}"],
      exclude: [
        "src/features/**/*.test.{ts,tsx}",
        "src/features/**/*.spec.{ts,tsx}",
        "src/features/**/index.ts",
        "src/features/**/*.d.ts",
      ],
      reporter: ["text", "html", "lcov"],
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 70,
        lines: 70,
      },
    },
  },
});
