# Cloudflare Pages Deployment Runbook — SkillForge OS V5

**Status:** prepared, not deployed. No deployment has been performed.  
**Target:** Cloudflare Pages **free plan** (static hosting, no paid services, no secrets in the repo).  
**Build contract:** `npm run build` → `dist/`  
**Prepared:** 2026-12-03 · **Updated:** 2026-12-04

> 2026-12-04 update: a Git remote now exists
> (`origin` → `yoredream03-ux/SKILLEFOREG-PRO`) but its `main` has an unrelated one-commit history;
> see `docs/release-readiness-2026-12-04.md` before pushing. `public/_headers` now also contains
> CSP, HSTS, COOP, `X-Frame-Options: DENY`, `nosniff` and referrer/permissions policies. Node 22+
> is required (Capacitor CLI 8). No deploy was run.
>
> Do not run the deploy steps until the repository owner gives explicit approval.
> This document contains no credentials and must never contain any.

---

## 1. What is already in the repository

| File | Purpose | Verified |
|---|---|---|
| `wrangler.toml` | Pages project name and output directory | Manually reviewed; not machine-validated |
| `public/_redirects` | SPA fallback: `/* /index.html 200` | Copied into `dist/` by Vite |
| `public/_headers` | Asset caching + basic security headers | Copied into `dist/` by Vite |
| `src/lib/env.ts` | Canonical URL falls back to `window.location.origin` | Modified, not committed |
| `dist/` | Production output | Built successfully (2,219 modules) |

`wrangler.toml`:

```toml
name = "skillforge-os-v5"
pages_build_output_dir = "dist"
compatibility_date = "2026-12-02"
```

No application secrets are required. Only public `VITE_*` values are read at build time.

---

## 2. Prerequisites

1. A Cloudflare account (free; no credit card required for Pages static hosting).
2. Node.js 22+ on the build machine (Capacitor CLI 8 requires Node 22+).
3. Either:
   - **Option A — Git integration:** a Git remote containing this repository.
   - **Option B — Direct upload:** Wrangler run locally; no remote required.

The repository now has an `origin` remote, but `origin/main` is an unrelated one-commit history.
Decide on the GitHub publication strategy first (`docs/release-readiness-2026-12-04.md` §6); pushing
requires owner approval. Option B (direct upload) still works without touching Git.

---

## 3. Option A — Git integration (recommended for repeatable deploys)

1. Push the repository to GitHub/GitLab (requires approval and a remote).
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the repository and branch (`main` after merge, or the feature branch for a preview).
4. Build settings:

   | Setting | Value |
   |---|---|
   | Framework preset | None / Vite |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | repository root |

5. Environment variables (Production **and** Preview):

   | Variable | Value | Required |
   |---|---|---|
   | `NODE_VERSION` | `22` | Yes |
   | `VITE_APP_NAME` | `SkillForge OS` | Optional (default exists) |
   | `VITE_APP_URL` | `https://<project>.pages.dev` (production only) | Optional |

   `VITE_APP_URL` is optional because `src/lib/env.ts` falls back to the runtime origin. Set it on
   the production environment if you want canonical/OG URLs to be explicit rather than inferred.

6. Deploy. Every branch push creates a preview URL; the production branch creates the live URL.

**Do not** add `CLOUDFLARE_API_TOKEN` to the repository or to build-time variables. Git integration
does not need it.

---

## 4. Option B — Direct upload with Wrangler (no Git remote)

> **Environment note (2026-12-03):** `npx --yes wrangler --version` was attempted in this Termux
> environment and exited **1** with no version output (only an npm deprecation warning). Wrangler
> could not be validated here. Use **Option A (dashboard/Git integration)** from this device, or run
> Option B from a supported desktop/CI environment. Do not assume the local Wrangler path works until
> it has been verified elsewhere.

Run from the project root, only after approval:

```bash
# 1. Verify the tree first
npm run verify

# 2. Build
npm run build

# 3. Authenticate once (opens a browser; no secret is written to the repo)
npx wrangler login
npx wrangler whoami          # confirm the account

# 4. Create the project on first deploy, then upload
npx wrangler pages deploy dist \
  --project-name=skillforge-os-v5 \
  --branch=main
```

Notes:

- `npx wrangler` downloads Wrangler on demand; no global install is required.
- If the working tree is dirty, Wrangler may refuse to deploy. Either commit (requires approval) or
  pass `--commit-dirty=true` for a throwaway preview. **Do not** use `--commit-dirty=true` for a
  production release.
- For CI, set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as CI secrets — never in
  `package.json`, `wrangler.toml`, `.env`, or the repo. Token scope: **Account → Cloudflare Pages: Edit**.
- Direct upload does not run `npm run build`; the `dist/` you pass is what gets published.

---

## 5. Post-deploy verification (required before calling it live)

Replace `<URL>` with the preview or production URL.

### 5.1 Routes

```bash
base="https://<URL>"
fail=0
for p in "" marketplace my-skills builder community community/layla \
         community/this-profile-does-not-exist profile analytics copy \
         settings notifications help dashboard this-route-does-not-exist; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$base/$p")
  echo "$code /$p"
  [ "$code" = "200" ] || fail=$((fail+1))
done
echo "sweep-failures:$fail"
```

Expected: every line `200`, `sweep-failures:0`. Unknown paths return the in-app 404 with HTTP 200
(SPA fallback), not a server 404.

### 5.2 Assets and runtime files

```bash
for a in /site.webmanifest /favicon.svg /og-cover.svg /robots.txt /_redirects /_headers; do
  curl -s -o /dev/null -w "%{http_code} $a\n" "$base$a"
done
```

Expected: all `200`.

### 5.3 Headers

```bash
curl -sI "$base/" | grep -iE 'content-security-policy|x-frame-options|x-content-type-options|referrer-policy|permissions-policy|cross-origin-opener-policy|strict-transport-security|cache-control'
curl -sI "$base/assets/$(basename "$(grep -o 'assets/index-[^"]*\.js' dist/index.html | head -1)")" \
  | grep -i cache-control
```

Expected:

- HTML: `cache-control: public, max-age=0, must-revalidate`
- Fingerprinted JS/CSS: `cache-control: public, max-age=31536000, immutable`
- `content-security-policy` containing `frame-ancestors 'none'` and the script hash
- `x-frame-options: DENY`
- `x-content-type-options: nosniff`
- `referrer-policy: strict-origin-when-cross-origin`
- `permissions-policy: camera=(), microphone=(), geolocation=()`
- `cross-origin-opener-policy: same-origin`
- `strict-transport-security` (on the deployed HTTPS domain)

### 5.4 Browser smoke test

Open the URL on a real Android device and confirm:

- the app renders (no blank screen, no console-blocking error);
- deep-linking directly to `/builder` and `/community/layla` works;
- Arabic toggles `dir="rtl"`;
- no mixed-content or failed asset requests in DevTools.

### 5.5 Record the result

Record the URL, timestamp, commit SHA, route sweep output, and header output in the deployment log.
Only then update project docs to say "deployed".

---

## 6. Rollback

- **Git integration:** Pages → project → Deployments → select the previous successful deployment →
  **Rollback**.
- **Direct upload:** redeploy the previous `dist/` or rerun the previous commit's build.

No database or server state exists, so rollback is stateless.

---

## 7. Known gaps to decide before production

These are **not** deployment blockers for a preview, but are recorded in `FULL_PROJECT_AUDIT.md`:

| Gap | Impact | Status |
|---|---|---|
| CSP, `frame-ancestors`, HSTS | Weaker XSS/clickjacking/transport hardening | **Resolved 2026-12-04** in `public/_headers` and `vercel.json` |
| Soft 404s | Unknown paths return HTTP 200 | Accepted SPA behavior; use a Pages Function for true 404s if required |
| Relative SVG `og:image` | Weak social cards | `twitter:image` added; an absolute PNG OG image is still recommended for best cards |
| No service worker | No offline reload | Android APK works offline from bundled assets; web offline reload is out of scope |
| `wrangler.toml` not machine-validated | A typo appears only at deploy time | Validate on the first preview deploy or from CI |

---

## 8. Free-plan boundaries

Cloudflare Pages static hosting is free for this workload. The free plan covers static requests and
bandwidth for a personal project and includes preview deployments. Limits (builds per month, file
size, custom domains) change over time — check the current Cloudflare Pages limits page before
relying on a specific number. No paid add-on is required by this repository.
