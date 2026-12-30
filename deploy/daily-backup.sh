set -euo pipefail

while true; do
  if [ "$(date +%H)" -ge 3 ] && ! compgen -G "/backups/health-$(date +%F)-*.dump" > /dev/null; then
    bash /deploy/backup.sh
  fi
  sleep 10m
done
