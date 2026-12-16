import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    // Send /backend/* to the PHP server, so the page and the API share one
    // origin and the PHPSESSID cookie (with the nonce session) works
    proxy: { '/backend': 'http://localhost:8000' },
  },
})
