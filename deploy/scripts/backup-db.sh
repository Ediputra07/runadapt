#!/usr/bin/env bash
# Arsip PostgreSQL skema public. Jalankan dari Git Bash atau terminal Linux.
set -euo pipefail
umask 077

: "${PGHOST:?Tetapkan PGHOST}"
: "${PGUSER:?Tetapkan PGUSER}"
: "${PGDATABASE:?Tetapkan PGDATABASE}"
: "${PGMAJOR:?Tetapkan PGMAJOR sesuai server PostgreSQL}"
[[ $PGMAJOR =~ ^[1-9][0-9]$ ]] || { echo 'PGMAJOR harus dua digit.' >&2; exit 1; }
export PGPORT="${PGPORT:-5432}"
export PGSSLMODE="${PGSSLMODE:-require}"
case "$PGSSLMODE" in
  require|verify-ca|verify-full) ;;
  disable) [[ $PGHOST == 127.0.0.1 || $PGHOST == localhost ]] || exit 1 ;;
  *) echo 'Gunakan koneksi SSL untuk backup jarak jauh.' >&2; exit 1 ;;
esac
export PGCONNECT_TIMEOUT=15
export MSYS_NO_PATHCONV=1

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
cd "$root"
mkdir -p backups
tmp=$(mktemp -d backups/.pending.XXXXXX)
trap 'rm -f -- "$tmp/data.dump"; rmdir -- "$tmp"' EXIT

pg() {
  if [[ ${BACKUP_CLIENT:-docker} == native ]]; then
    "$@"
  else
    docker run --rm -i -e PGHOST -e PGPORT -e PGUSER -e PGDATABASE \
      -e PGSSLMODE -e PGCONNECT_TIMEOUT -e PGPASSWORD "postgres:$PGMAJOR" "$@"
  fi
}

server=$(pg psql -XAt -v ON_ERROR_STOP=1 -c 'SHOW server_version_num' | tr -d '\r')
[[ $server =~ ^[0-9]+$ && $((server / 10000)) == "$PGMAJOR" ]] || {
  echo 'Versi server berbeda. Periksa PGMAJOR.' >&2
  exit 1
}
client=$(pg pg_dump --version)
[[ $client == *" $PGMAJOR."* ]] || { echo 'Versi pg_dump berbeda.' >&2; exit 1; }
pg pg_dump --format=custom --no-owner --no-privileges --schema=public > "$tmp/data.dump"
pg pg_restore --list < "$tmp/data.dump" > /dev/null
file="backups/runadapt-$(date -u +%Y%m%dT%H%M%SZ)-${tmp##*.}.dump"
mv -n "$tmp/data.dump" "$file"
[[ ! -e $tmp/data.dump ]] || { echo 'Nama arsip sudah ada.' >&2; exit 1; }
echo "$file"
