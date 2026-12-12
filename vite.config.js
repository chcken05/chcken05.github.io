import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://chcken05.github.io (user site), so the base path is '/'.
export default defineConfig({
  base: '/',
  plugins: [react()],
})
