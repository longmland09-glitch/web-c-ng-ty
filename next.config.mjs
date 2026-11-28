/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  // Traditional Chinese moved to the root; keep old /zh-tw/ links working
  async redirects() {
    return [{ source: "/zh-tw/:path*", destination: "/:path*", permanent: true }];
  },
};
export default nextConfig;
