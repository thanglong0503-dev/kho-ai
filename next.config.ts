import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Proxy mặc định chỉ chuyển tiếp 10 MB đầu của mỗi lượt gửi, phần sau bị cắt mất. Tệp tải lên đã chia phần nhỏ (src/lib/tai-len.ts);
  // mức này dành cho tài liệu soạn trên web (tới 20 MB) và ảnh dán (tới 10 MB)
  experimental: { proxyClientMaxBodySize: "25mb" },
  // Trung tâm nội bộ: chặn lập chỉ mục ở mọi đường dẫn, kể cả tệp tĩnh
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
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
