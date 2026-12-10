#!/usr/bin/env bash
# Installed on the VPS as /usr/local/sbin/sundargaan-deploy (root:root, mode 0755).
# The GitHub Actions deploy user may run only this command with sudo.
set -euo pipefail

release="${1:?Usage: sundargaan-deploy /tmp/sundargaan-<commit-sha>}"
case "$release" in /tmp/sundargaan-[0-9a-f]*) ;; *) echo "Invalid release directory" >&2; exit 64 ;; esac
test -f "$release/server.js"

/usr/bin/node --check "$release/server.js"
install -o root -g root -m 0644 "$release/server.js" /opt/sundargaan/server.js

systemctl restart sundargaan-api
for attempt in $(seq 1 15); do
  if curl --fail --silent --show-error http://127.0.0.1:8787/health >/dev/null; then
    break
  fi
  if [ "$attempt" = 15 ]; then
    echo 'Sundargaan API did not become healthy after restart.' >&2
    systemctl status sundargaan-api --no-pager -l >&2 || true
    journalctl -u sundargaan-api -n 40 --no-pager >&2 || true
    exit 1
  fi
  sleep 1
done
rm -rf "$release"
echo "Sundargaan API deployed successfully."
