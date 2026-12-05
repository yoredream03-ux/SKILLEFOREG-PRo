#!/usr/bin/env bash
# Build the Capacitor Android app from the current web sources.
#
# Usage:
#   bash scripts/build-android.sh              # assembleDebug
#   bash scripts/build-android.sh bundleRelease
#
# Inside Termux the SDK build-tools AAPT2 is an x86_64 binary, so this script
# automatically uses an aarch64 AAPT2 when one is available. Override it with
# ANDROID_AAPT2_OVERRIDE=/path/to/aapt2. On desktop/CI no override is needed.
set -euo pipefail

cd "$(dirname "$0")/.."

npm run build
npx cap sync android

gradle_args=()
if [[ -n "${ANDROID_AAPT2_OVERRIDE:-}" ]]; then
  gradle_args+=("-Pandroid.aapt2FromMavenOverride=${ANDROID_AAPT2_OVERRIDE}")
elif [[ -x "${HOME}/android-tools/amir37/build-tools/37.0.0/aapt2" ]]; then
  gradle_args+=("-Pandroid.aapt2FromMavenOverride=${HOME}/android-tools/amir37/build-tools/37.0.0/aapt2")
fi

task="${1:-assembleDebug}"
shift || true

cd android
./gradlew "${task}" ${gradle_args[@]+"${gradle_args[@]}"} "$@"
