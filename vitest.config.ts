import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Окремий конфіг для тестів (вищий пріоритет за vite.config.ts):
// прод-збірка `vite build` далі читає лише vite.config.ts і не бачить тестових опцій.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
