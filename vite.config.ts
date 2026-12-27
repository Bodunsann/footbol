import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: repo name for GitHub Pages (https://bodunsann.github.io/footbol/)
export default defineConfig({
  base: '/footbol/',
  plugins: [react()],
})
