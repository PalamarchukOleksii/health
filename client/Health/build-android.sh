#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

keys=${HEALTH_KEYS:-$HOME/.health-keys}

if [ ! -f "$keys/health.keystore" ]; then
  mkdir -p "$keys"
  chmod 700 "$keys"
  openssl rand -hex 32 | tr -d '\n' > "$keys/password"
  keytool -genkeypair -keystore "$keys/health.keystore" -storetype PKCS12 -alias health -keyalg RSA -keysize 4096 -validity 10000 -dname CN=Health -storepass:file "$keys/password"
  chmod 600 "$keys"/*
  echo "Created the signing key in $keys. Back it up: without it, installed apps cannot be updated."
fi

[ -d node_modules ] || npm ci
cp package.json package.json.bak
trap 'mv package.json.bak package.json' EXIT
export EXPO_PUBLIC_SERVER_URL=${SERVER_URL:-}
CI=1 npx expo prebuild --platform android --clean --no-install

./android/gradlew -p android assembleRelease \
  -PreactNativeArchitectures="${ARCHITECTURES:-arm64-v8a}" \
  -Pandroid.injected.signing.store.file="$keys/health.keystore" \
  -Pandroid.injected.signing.store.password="$(cat "$keys/password")" \
  -Pandroid.injected.signing.key.alias=health \
  -Pandroid.injected.signing.key.password="$(cat "$keys/password")"

cp android/app/build/outputs/apk/release/app-release.apk health.apk
echo "Built client/Health/health.apk"
