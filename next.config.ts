import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 核心配置：防止 canvas 等二进制依赖报错
  serverExternalPackages: ['pdf-parse'],
};

export default nextConfig;
