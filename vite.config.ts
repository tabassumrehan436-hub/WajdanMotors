import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    proxy: {
      // Only proxy actual API endpoints, not UI routes
      '/admin/login': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/cars': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
    middlewareMode: false,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
