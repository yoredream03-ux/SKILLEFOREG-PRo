#!/usr/bin/env bash
# Build the static site for GitHub Pages, auto-detecting the project-site base
# path. Project sites live at https://<owner>.github.io/<repo>/, so the Vite
# base must be /<repo>/. User/organisation sites (owner.github.io) use /.
set -euo pipefail

owner="${GITHUB_REPOSITORY_OWNER:-}"
repo=""

if [ -n "${GITHUB_REPOSITORY:-}" ]; then
  owner="${GITHUB_REPOSITORY%%/*}"
  repo="${GITHUB_REPOSITORY#*/}"
fi

if [ -z "$owner" ] || [ -z "$repo" ]; then
  remote="$(git remote get-url origin 2>/dev/null || true)"
  if [[ "$remote" =~ github\.com[:/]([^/]+)/([^/.]+)(\.git)?$ ]]; then
    owner="${BASH_REMATCH[1]}"
    repo="${BASH_REMATCH[2]}"
  fi
fi

owner="${owner:-yoredream03-ux}"
repo="${repo:-SKILLEFOREG-PRO}"

if [ "$repo" = "$owner.github.io" ]; then
  base="/"
else
  base="/$repo/"
fi

export VITE_BASE_PATH="${VITE_BASE_PATH:-$base}"
export SITE_URL="${SITE_URL:-https://$owner.github.io}"

echo "GitHub Pages build"
echo "  site: $SITE_URL"
echo "  base: $VITE_BASE_PATH"

npx tsc -b
npx vite build
node scripts/create-404.mjs
node scripts/generate-sitemap.mjs
node scripts/verify-pages-build.mjs
