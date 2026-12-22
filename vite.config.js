import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  base: "./",
  plugins: [react()],
  // Testes unitários (vitest) só em src/: as pastas de projetos de aula têm
  // suítes próprias (Playwright, Cypress…) que não rodam aqui.
  test: {
    include: ["src/**/*.test.js", "src/**/*.test.jsx"],
  },
});
