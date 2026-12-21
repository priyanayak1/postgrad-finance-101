/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site from /<repo>/
  base: '/postgrad-finance-101/',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
