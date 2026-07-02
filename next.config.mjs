/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // LiveKit's client libs are ESM; transpile to be safe across Next versions.
  transpilePackages: ["@livekit/components-react", "@livekit/components-styles"],
  images: {
    // Cloudflare R2 public bucket domain gets added here once configured (Phase 7).
    remotePatterns: [],
  },
};

export default nextConfig;
