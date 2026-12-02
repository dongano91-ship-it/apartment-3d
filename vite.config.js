import { defineConfig } from "vite";

// Отдельный порт, чтобы не конфликтовать с другими проектами на 5173/5174.
// host: true позволяет открывать квартиру с телефона в той же сети.
export default defineConfig({
  server: {
    host: true,
    port: 5188,
  },
  preview: {
    host: true,
    port: 4188,
  },
});
