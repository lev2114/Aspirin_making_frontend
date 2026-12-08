import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.ASPIRIN_API_TARGET || 'http://localhost:8080'
  const proxy = {
    '/api/aspirin-static': { target: apiTarget, changeOrigin: true, rewrite: (path: string) => path.replace(/^\/api\/aspirin-static/, '/static') },
    '/api': { target: apiTarget, changeOrigin: true },
    '/aspirin-s3': { target: env.ASPIRIN_S3_TARGET || 'http://localhost:9000', changeOrigin: true, rewrite: (path: string) => path.replace(/^\/aspirin-s3/, '') },
  }
  return {
    plugins: [react()],
    worker: { format: 'es' },
    server: { port: 3000, strictPort: true, proxy },
    preview: { proxy },
  }
})
