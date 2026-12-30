set -euo pipefail

PGPASSWORD=$(cat /secrets/database_password) pg_restore -h database -U health -d health --clean --if-exists --no-owner --single-transaction "/backups/$1"
echo "Restored $1"
