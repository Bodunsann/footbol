import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base '/': Vercel serve site from root
export default defineConfig({
  base: '/',
  plugins: [react()],
})
