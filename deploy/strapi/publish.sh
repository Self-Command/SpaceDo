#!/usr/bin/env bash
set -euo pipefail

release="${1:?release path is required}"
case "$release" in
  /var/www/strapi/releases/*) ;;
  *)
    echo "Invalid release path: $release" >&2
    exit 1
    ;;
esac

current=/var/www/strapi/current
previous=""

if [ -L "$current" ]; then
  previous="$(readlink "$current" || true)"
  case "$previous" in
    /var/www/strapi/releases/*) ;;
    *) previous="" ;;
  esac
fi

rm -rf "$release/public/uploads"
ln -s /var/www/strapi/shared/uploads "$release/public/uploads"
chown -R strapi:strapi /var/www/strapi
ln -sfn "$release" "$current"
test "$(readlink "$current")" = "$release"

ln -sfn /etc/nginx/sites-available/media.spacedo.org.conf \
  /etc/nginx/sites-enabled/media.spacedo.org.conf
nginx -t
systemctl reload nginx
systemctl daemon-reload
systemctl enable strapi
systemctl restart strapi

for attempt in $(seq 1 60); do
  if curl -fsS http://127.0.0.1:1337/api/media-sync/health >/dev/null; then
    ls -1dt /var/www/strapi/releases/* | tail -n +3 | xargs -r rm -rf
    exit 0
  fi

  if [ "$attempt" = 60 ]; then
    systemctl status strapi --no-pager || true
    journalctl -u strapi -n 120 --no-pager || true
    if [ -n "$previous" ] && [ "$previous" != "$release" ]; then
      ln -sfn "$previous" "$current"
      systemctl restart strapi
    fi
    exit 1
  fi

  sleep 2
done
