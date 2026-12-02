import type { MetadataRoute } from "next";

// Trang nội bộ: không cho máy tìm kiếm lập chỉ mục
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
