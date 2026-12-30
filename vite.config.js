import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve, dirname} from 'path'
import { fileURLToPath } from 'url'
import { visualizer } from 'rollup-plugin-visualizer';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    visualizer({
    filename: 'dist/stats.html',
    open: true,
    gzipSize: true,
    brotliSize: true,
  }),
  ],
  
  build: {
    rollupOptions: {
      input: { main: resolve(dirname(fileURLToPath(import.meta.url)), "index.html"), recruiter: resolve(dirname(fileURLToPath(import.meta.url)), "recruiter.html"), synapse: resolve(dirname(fileURLToPath(import.meta.url)), "synapse.html"), prism: resolve(dirname(fileURLToPath(import.meta.url)), "prism.html"), aura: resolve(dirname(fileURLToPath(import.meta.url)), "aura.html"), vector: resolve(dirname(fileURLToPath(import.meta.url)), "vector.html") },
    },
  },
  server: {
    open: true,
  },
  resolve: {
    alias: {
      '#components': resolve(dirname(fileURLToPath(import.meta.url)), 'src/components'),
      '#constants': resolve(dirname(fileURLToPath(import.meta.url)), 'src/constants'),
      '#store': resolve(dirname(fileURLToPath(import.meta.url)), 'src/store'),
      '#hoc': resolve(dirname(fileURLToPath(import.meta.url)), 'src/hoc'),
      '#windows': resolve(dirname(fileURLToPath(import.meta.url)), 'src/windows'),
    }
  }
})
