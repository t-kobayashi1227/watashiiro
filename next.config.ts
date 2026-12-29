import type { NextConfig } from "next";

/* Codespaces のブラウザ用アドレスで開発サーバーを開けるようにする（この Codespace のものだけ。公開用には影響しない） */
const codespace = process.env.CODESPACE_NAME;
const codespaceDomain = process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN ?? "app.github.dev";

const nextConfig: NextConfig = {
  allowedDevOrigins: codespace ? [`${codespace}-3000.${codespaceDomain}`] : [],
  cacheComponents: true,
  partialPrefetching: true,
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
