import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PDFKit resolves its standard fonts and helpers from its own package tree,
  // so it must stay a real node module instead of being bundled.
  serverExternalPackages: ["pdfkit"],
  outputFileTracingIncludes: {
    "/*": ["./dev.db", "./prisma/*.db"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
