import { defineConfig } from "vite";

export default defineConfig({
  server: {
    open: true,
    host: true, // Expõe para rede local
  },
  build: {
    target: "esnext",
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three"],
          gsap: ["gsap"],
        },
      },
    },
    // Otimização de assets
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1000,
  },
  // Otimização de dependências
  optimizeDeps: {
    include: ["three", "gsap"],
  },
});
