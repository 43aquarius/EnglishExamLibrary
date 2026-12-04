import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // 真题 PDF 库（upload/cet6_share，665MB）只存在本地沙箱，不进 Git 也不进部署包。
  // Next 的文件追踪会把 route.ts 里读到的 upload/** 一并复制进 .next/standalone，
  // 导致部署包膨胀到 600MB+ 而发布失败，这里显式排除。
  outputFileTracingExcludes: {
    "*": ["./upload/**"],
  },
};

export default nextConfig;
