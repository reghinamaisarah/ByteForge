import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ['res.cloudinary.com', 'placehold.co', 'c4.wallpaperflare.com', 'upload.wikimedia.org', 'blogger.googleusercontent.com','www.w3schools.com'],
  },
  devIndicators: false,
  eslint: {
    ignoreDuringBuilds: true, // Disables ESLint during builds
  },
  typescript: {
    ignoreBuildErrors: true, // Optional: Disable TypeScript errors too
  },
};

export default nextConfig;
