// Configuração do Vite, o servidor do site em desenvolvimento
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Garante uma cópia só do React no monorepo
    dedupe: ["react", "react-dom"],
  },
  server: {
    // Pedidos para /api vão para a API na porta 3333
    proxy: {
      "/api": {
        target: "http://localhost:3333",
        changeOrigin: true,
      },
    },
  },
});
