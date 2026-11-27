/** @type {import('next').NextConfig} */

/**
 * GitHub Pages 项目站点部署在 https://<user>.github.io/<repo>/，
 * 需要 basePath 才能正确加载资源与站内链接。
 * - 默认（GitHub Actions 构建）：自动取仓库名作为 basePath，如 /mednex
 * - 自定义域名 / 用户主页：在仓库 Variables 里设置 BASE_PATH=/（表示无前缀）
 */
function resolveBasePath() {
  const repo = (process.env.GITHUB_REPOSITORY ?? "").split("/")[1] ?? "";
  const explicit = process.env.BASE_PATH;
  if (explicit !== undefined) {
    if (explicit === "" || explicit === "/") return "";
    return explicit.startsWith("/") ? explicit : `/${explicit}`;
  }
  return process.env.GITHUB_ACTIONS && repo ? `/${repo}` : "";
}

const basePath = resolveBasePath();

const nextConfig = {
  reactStrictMode: true,
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
