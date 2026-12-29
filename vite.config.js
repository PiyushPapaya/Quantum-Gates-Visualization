import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './', // relative paths, so the build also works in the subfolder on GitHub Pages
  plugins: [react()],
  server: {
    port: 3000,
    open: true
  }
})
