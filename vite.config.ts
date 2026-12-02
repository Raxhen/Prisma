import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Alias @ = carpeta src. Los componentes se importan siempre con
    // import { Button } from '@/components'. El mismo alias está en tsconfig.app.json
    // (para TypeScript) y en .storybook/main.ts (para Storybook).
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // La app se abre siempre en http://localhost:3000
    port: 3000,
    // Si el puerto 3000 está ocupado, Vite avisa con un error en vez de usar otro
    strictPort: true,
  },
  preview: {
    port: 3000,
    strictPort: true,
  },
})
