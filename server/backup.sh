#!/usr/bin/env bash
# Daily consistent backup of the SQLite database and private audition recordings.
# Install as /usr/local/sbin/sundargaan-backup (root:root, mode 0750).
set -euo pipefail

data_dir="${DATA_DIR:-/var/lib/sundargaan}"
backup_dir="${BACKUP_DIR:-/var/backups/sundargaan}"
keep_days="${BACKUP_KEEP_DAYS:-30}"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
work_dir="${backup_dir}/.working-${stamp}"
final_dir="${backup_dir}/${stamp}"

case "$keep_days" in ''|*[!0-9]*) echo 'BACKUP_KEEP_DAYS must be a whole number.' >&2; exit 64 ;; esac
test -x /usr/bin/sqlite3 || { echo 'sqlite3 is required for consistent backups.' >&2; exit 69; }
test -f "${data_dir}/sundargaan.db" || { echo 'Sundargaan database not found.' >&2; exit 66; }

umask 077
install -d -m 700 "$backup_dir"
trap 'rm -rf "$work_dir"' EXIT
install -d -m 700 "$work_dir/uploads"
/usr/bin/sqlite3 "${data_dir}/sundargaan.db" ".backup '${work_dir}/sundargaan.db'"
if [ -d "${data_dir}/uploads" ]; then cp -a "${data_dir}/uploads/." "${work_dir}/uploads/"; fi
printf '%s  %s\n' "$(date -u +%FT%TZ)" "${stamp}" > "${work_dir}/manifest.txt"
mv "$work_dir" "$final_dir"
find "$backup_dir" -mindepth 1 -maxdepth 1 -type d -name '20*Z' -mtime "+${keep_days}" -exec rm -rf {} +
trap - EXIT
echo "Backup completed: ${final_dir}"
