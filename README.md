# Health

A self-hosted app for tracking food, water, workouts and body weight.

## Run the server

You need Docker with Docker Compose. Run this in this folder:

```bash
docker compose up -d --build
```

This starts the server and the database, creates the passwords and keys, and fills in the food and exercise lists. Open `http://localhost:5007/api/v1/health` to check it. It shows `Healthy` when everything works.

In Expo Go, enter `http://<address of this computer>:5007` as the server address and create a user. The installed app only connects to `https://` addresses, see [Use it from the internet](#use-it-from-the-internet).

To use another port, run `echo PORT=8080 > .env` before starting.

The server uses plain `http://`, so use it like this only in your home network or over a VPN.

## Use it from the internet

You need a domain name that points to this computer, with ports 80 and 443 open. Save the domain once, then start the server again:

```bash
printf 'COMPOSE_FILE=compose.yaml:compose.https.yaml\nDOMAIN=health.example.com\n' > .env
docker compose up -d --build
```

The certificate is created and renewed for you. In the app, enter `https://health.example.com` as the server address. The `http://` address no longer works.

## Update

```bash
git pull
docker compose up -d --build
```

The database is updated when the server starts.

## Backups

A backup is saved to the `backups` folder every day at 03:00 and kept for two weeks. If the computer is off at that time, the backup is made when it is next on. Nothing is saved until there is a user. Copy the folder to another device from time to time. To save one now:

```bash
docker compose exec backup bash /deploy/backup.sh
```

To restore one, which replaces the current data:

```bash
docker compose exec backup bash /deploy/restore.sh health-2026-12-30-120000.dump
docker compose restart server
```

This also works on a new computer: start the server there, then copy the file into its `backups` folder.

## Stop

```bash
docker compose down
```

Your data stays. `docker compose down -v` deletes all data and passwords, but not the backups.

## Build the Android app

You need Node.js, the Android SDK and Java 17 or 21:

```bash
cd client/Health
./build-android.sh
```

This creates `health.apk`. Copy it to the phone and open it to install.

The first build creates a signing key in `~/.health-keys`. Back up this folder and keep it private. Without it you cannot update the installed app.

## Development

The server needs the .NET 11 SDK and PostgreSQL 18. Set its secrets once, then start it:

```bash
cd server/src/HealthApi
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Database=health_api;Username=<user>;Password=<password>"
dotnet user-secrets set "Jwt:Key" "$(openssl rand -hex 32)"
dotnet run
```

The app runs in Expo Go:

```bash
cd client/Health
npm install
npx expo start
```

## Licence

[MIT](LICENSE)
