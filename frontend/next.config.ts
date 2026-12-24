import type { NextConfig } from 'next'

const rawBackendTarget = process.env.BACKEND_API_TARGET || 'http://127.0.0.1:8000'
const backendOrigin = rawBackendTarget.replace(/\/+$/, '').replace(/\/api$/, '')

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendOrigin}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
