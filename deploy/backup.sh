set -euo pipefail

export PGPASSWORD=$(cat /secrets/database_password)

query() {
  psql -h database -U health -Atc "$1" health
}

users=$(query "select to_regclass('\"Users\"')")
if [ -n "$users" ]; then
  users=$(query 'select 1 from "Users" limit 1')
fi
if [ -z "$users" ]; then
  echo "Nothing to back up yet: there are no users."
  exit
fi

file=/backups/health-$(date +%Y-%m-%d-%H%M%S).dump
pg_dump -h database -U health -Fc -f "$file.part" health
mv "$file.part" "$file"
find /backups -name 'health-*.dump' -mtime +14 -delete
echo "Saved $file"
