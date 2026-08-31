import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '../', '')

  return {
    envDir: '../',
    plugins: [react()],
    define: {
      __APP_ENV__: JSON.stringify(env),
    },
  }
})
