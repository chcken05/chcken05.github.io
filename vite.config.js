import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://chcken05.github.io (user site), so the base path is '/'.
export default defineConfig({
  base: '/',
  plugins: [react()],
  // projects/ holds separate apps with their own package.json. Keep Vite out of them.
  optimizeDeps: { entries: ['index.html'] },
  server: { watch: { ignored: ['**/projects/**'] } },
})
