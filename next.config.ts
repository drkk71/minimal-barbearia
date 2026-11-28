import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [{ source: "/", destination: "/preview-v2-landing.html", permanent: false }];
  },
};
export default config;
