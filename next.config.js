module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {protocol: "https", hostname: "images.unsplash.com"},
      {protocol: "https", hostname: "*.supabase.co"},
    ],
  },
  async headers() {
    return [
      {source: "/:path*", headers: [
        {key: "X-Content-Type-Options", value: "nosniff"},
        {key: "Referrer-Policy", value: "strict-origin-when-cross-origin"},
        {key: "X-Frame-Options", value: "SAMEORIGIN"},
      ]},
      {source: "/admin/:path*", headers: [{key: "X-Robots-Tag", value: "noindex, nofollow"}]},
      {source: "/gallery/:path*", headers: [{key: "Cache-Control", value: "public, max-age=31536000, immutable"}]},
    ];
  },
};
