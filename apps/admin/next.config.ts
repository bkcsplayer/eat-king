import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 设置基础路径为 /admin
  basePath: '/admin',
  
  // 启用 standalone 输出模式（Docker 部署优化）
  output: 'standalone',
  
  // 图片优化配置
  images: {
    unoptimized: true,
  },
  
  // 禁用 X-Powered-By header
  poweredByHeader: false,
  
  // 严格模式
  reactStrictMode: true,
};

export default nextConfig;
