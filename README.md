# Health

A self-hosted app for tracking food, water, workouts and body weight.

- **Food:** log meals from about 1,200 included foods, your own foods or recipes, scan barcodes, or read the nutrients from a photo of the label
- **Water:** log water and other drinks, with your own quick amounts
- **Workouts:** log sets for about 900 included exercises, and plan workouts with routines
- **Weight:** follow your weight towards a goal
- **Progress:** goals, charts, personal records and a home screen you can arrange yourself
- **Privacy:** everything stays on your own server, and you can export or delete your data in the app

## Run the server

You need Docker with Docker Compose. Run this in this folder:

```bash
docker compose up -d --build
```

This starts the server and the database, creates the passwords and keys, and fills in the food and exercise lists. Open `http://localhost:5007/api/v1/health` to check it. It shows `Healthy` when everything works.

In Expo Go, enter `http://<address of this computer>:5007` as the server address and create a user. The installed app only connects to `https://` addresses, see [Use it from anywhere](#use-it-from-anywhere).

To use another port, run `echo PORT=8080 > .env` before starting.

The server uses plain `http://`, so use it like this only in your home network.

## Use it from anywhere

[Tailscale](https://tailscale.com) gives the server an `https://` address that only your own devices can open. Install it on this computer and on the phone, log in to the same account on both, then run:

```bash
echo 'PORT=127.0.0.1:5007' > .env
docker compose up -d
sudo tailscale serve --bg 5007
```

The last command shows the address, like `https://computer.example.ts.net`. Enter it in the app, without a port. The `http://` address then only works on this computer.

## Update

```bash
git pull
docker compose up -d --build
```

The database is updated when the server starts.

## Forgotten password

This sets a new random password for the user and shows it:

```bash
docker compose exec server dotnet HealthApi.dll reset-password <username>
```

The user is logged out on all devices, and can choose another password in the app's settings.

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

To build your server's address into the app, so nobody has to enter it, run this instead:

```bash
SERVER_URL=https://computer.example.ts.net ./build-android.sh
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
