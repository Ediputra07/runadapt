import type { NextConfig } from 'next'
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants'

const rawBackendTarget = process.env.BACKEND_API_TARGET || 'http://127.0.0.1:8000'
const backendOrigin = rawBackendTarget.replace(/\/+$/, '').replace(/\/api$/, '')

export default function config(phase: string): NextConfig {
  // npm run dev: proxy /api ke Laravel lokal
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return {
      async rewrites() {
        return [{ source: '/api/:path*', destination: `${backendOrigin}/api/:path*` }]
      },
    }
  }

  // npm run build: file statis di out/, /api diteruskan oleh Nginx
  return { output: 'export', trailingSlash: true }
}
