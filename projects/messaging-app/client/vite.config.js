import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // The API only accepts requests from this port (see CLIENT_ORIGIN in api/.env)
  server: { port: 5176, strictPort: true },
})
