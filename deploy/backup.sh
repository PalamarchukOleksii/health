set -euo pipefail

file=/backups/health-$(date +%Y-%m-%d-%H%M%S).dump
PGPASSWORD=$(cat /secrets/database_password) pg_dump -h database -U health -Fc -f "$file.part" health
mv "$file.part" "$file"
find /backups -name 'health-*.dump' -mtime +14 -delete
echo "Saved $file"
