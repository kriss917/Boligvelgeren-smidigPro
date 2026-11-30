import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // host: true gjør appen tilgjengelig for mobiler på samme nett
  server: { host: true },
  preview: { host: true },
})
