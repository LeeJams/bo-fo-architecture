import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 영역을 나누기 전 주소를 쓰던 링크가 깨지지 않게 합니다.
  async redirects() {
    return [
      { source: "/architectures", destination: "/backend", permanent: false },
      {
        source: "/architectures/:slug",
        destination: "/backend/:slug",
        permanent: false,
      },
    ];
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
