import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5189'

export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: { baseURL, locale: 'ru-RU' },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5189 --strictPort',
    url: baseURL,
  },
})
