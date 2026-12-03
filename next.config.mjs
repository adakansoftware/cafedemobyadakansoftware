/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        // Restrict embedding and document injection without blocking Next.js inline hydration.
        // This is a baseline policy, not a complete script/XSS policy.
        {
          key: 'Content-Security-Policy',
          value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
        },
      ],
    }]
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
