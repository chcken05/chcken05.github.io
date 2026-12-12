import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // The API only accepts requests from this port (see CLIENT_ORIGINS in api/.env)
  server: { port: 5175, strictPort: true },
})
