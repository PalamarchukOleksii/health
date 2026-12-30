set -euo pipefail

if [ -f /secrets/Jwt__Key ]; then
  exit
fi

random() {
  head -c 32 /dev/urandom | base64 -w 0 | tr '+/' '-_'
}

password=$(random)
printf %s "$password" > /secrets/database_password
printf %s "Host=database;Database=health;Username=health;Password='$password'" > /secrets/ConnectionStrings__DefaultConnection
random > /secrets/Jwt__Key
