#!/usr/bin/env bash
# 在 GitLab 所在服务器上一次性初始化 MEDNEX 静态站点。
# 用法（需要 sudo 权限）：
#   WEB_ROOT=/var/www/mednex PORT=8080 ./deploy/server-setup.sh
#
# 特点：使用独立端口（默认 8080），不改动 GitLab 自带的 nginx（80/443）。
set -euo pipefail

WEB_ROOT="${WEB_ROOT:-/var/www/mednex}"
PORT="${PORT:-8080}"

echo "==> 检查端口 ${PORT} 是否被占用"
if command -v ss >/dev/null 2>&1 && ss -ltn 2>/dev/null | grep -q ":${PORT} "; then
  echo "端口 ${PORT} 已被占用，请用 PORT=xxxx 指定其他端口后重试。" >&2
  exit 1
fi

echo "==> 安装 nginx（如未安装）"
if command -v apt-get >/dev/null 2>&1; then
  sudo apt-get update -y
  sudo apt-get install -y nginx
elif command -v dnf >/dev/null 2>&1; then
  sudo dnf install -y nginx
elif command -v yum >/dev/null 2>&1; then
  sudo yum install -y nginx
else
  echo "未识别的包管理器，请手动安装 nginx 后重试。" >&2
  exit 1
fi

echo "==> 创建站点目录 ${WEB_ROOT}"
sudo mkdir -p "$WEB_ROOT"
# 让部署用户（rsync 的 SSH 用户）拥有写权限
OWNER="${SUDO_USER:-$USER}"
sudo chown -R "$OWNER":"$OWNER" "$WEB_ROOT"

echo "==> 移除会占用 80 端口的默认站点（避免与 GitLab nginx 冲突）"
sudo rm -f /etc/nginx/sites-enabled/default /etc/nginx/conf.d/default.conf

echo "==> 写入 /etc/nginx/conf.d/mednex.conf（监听 ${PORT}）"
sudo tee /etc/nginx/conf.d/mednex.conf >/dev/null <<EOF
server {
    listen ${PORT};
    server_name _;

    root ${WEB_ROOT};
    index index.html;

    location / {
        try_files \$uri \$uri.html \$uri/ =404;
    }

    location /_next/static/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    error_page 404 /404.html;
    location = /404.html {
        internal;
    }
}
EOF

echo "==> 校验并加载 nginx"
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx

echo
echo "完成。请确认云厂商安全组/防火墙已放行 ${PORT} 端口。"
echo "访问：http://<服务器IP>:${PORT}"
