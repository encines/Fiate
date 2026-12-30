import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.1.156'],
  async redirects() {
    return [
      { source: '/privacy-policy', destination: '/privacy', permanent: true },
      { source: '/terms-of-service', destination: '/terms', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self'",
          },
        ],
      },
    ];
  },
  experimental: {
    staleTimes: {
      dynamic: 60,
      static: 180,
    },
    serverActions: {
      bodySizeLimit: '10mb', // Aumentado para subida de documentos/fotos
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'jmhchdtkvhhefqenukdx.supabase.co',
        port: '',
        pathname: '/storage/v1/object/**', // Permitimos todo el storage (public y sign)
      },
    ],
  },
};

export default nextConfig;
