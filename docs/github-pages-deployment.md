# GitHub Pages deployment

This runbook publishes the SkillForge OS V5 website as a static GitHub Pages project site:

**https://yoredream03-ux.github.io/SKILLEFOREG-PRO/**

The repository is `yoredream03-ux/SKILLEFOREG-PRO`, so the Vite base path is `/SKILLEFOREG-PRO/`.
`npm run build:pages` detects the repository name automatically and applies that base path. For a
user/organisation site named `<owner>.github.io`, it automatically uses `/` instead.

---

## 1. What is already prepared

| File | Purpose |
| --- | --- |
| `.github/workflows/deploy-pages.yml` | Builds with the Pages base path and deploys `dist/` through GitHub Actions |
| `.github/workflows/ci.yml` | Typecheck, lint, tests, contrast, default build **and** Pages build on pushes/PRs |
| `scripts/build-pages.sh` | Auto-detects owner/repo, sets `VITE_BASE_PATH` + `SITE_URL`, runs the build |
| `scripts/create-404.mjs` | Copies `dist/index.html` to `dist/404.html` for deep links |
| `scripts/generate-sitemap.mjs` | Writes `dist/sitemap.xml` and `dist/robots.txt` |
| `scripts/verify-pages-build.mjs` | Fails the build if any Pages artifact/base-path check is wrong |
| `public/.nojekyll` | Stops Jekyll from ignoring asset folders |
| `public/site.webmanifest` | Relative `id`/`scope`/`start_url`/icons so it works under a sub-path |
| `index.html` | Uses `%BASE_URL%` for icons, manifest and OG image |
| `src/App.tsx` | Passes `import.meta.env.BASE_URL` as the router basename |
| `src/hooks/useSEO.ts` | Prefixes canonical URLs with the base path and keeps 404 pages `noindex` |

## 2. Verify locally before pushing

```bash
npm ci
npm run verify          # typecheck + lint + 206 tests + contrast + default build
npm run build:pages     # base-path build + 404 + sitemap + artifact verification
```

`npm run build:pages` prints a summary such as:

```
GitHub Pages build
  site: https://yoredream03-ux.github.io
  base: /SKILLEFOREG-PRO/
...
pages build verification passed: 34 checks (base /SKILLEFOREG-PRO/)
```

Preview the exact Pages build:

```bash
VITE_BASE_PATH=/SKILLEFOREG-PRO/ npm run preview
# open http://127.0.0.1:4173/SKILLEFOREG-PRO/
```

Check a deep link and the fallback:

```bash
curl -I http://127.0.0.1:4173/SKILLEFOREG-PRO/marketplace
curl -I http://127.0.0.1:4173/SKILLEFOREG-PRO/404.html
```

## 3. Commit and push (requires your approval)

Nothing has been committed, pushed or deployed automatically. Review the changes first:

```bash
git status
git diff --stat
```

Then commit on a branch and push it:

```bash
git add -A
git commit -m "feat: prepare SkillForge OS website for GitHub Pages"
git push origin HEAD
```

### Getting the work onto `main`

The Pages workflow deploys on pushes to `main`. If your local branch is not `main`:

```bash
git switch -c main          # or: git branch -M main
git push -u origin main
```

The existing remote `main` currently has an unrelated one-line history. Choose **one** approach:

**A. Preserve the remote history (recommended if it contains anything useful):**

```bash
git fetch origin
git pull origin main --allow-unrelated-histories
# resolve any conflicts, then:
git push origin main
```

**B. Replace the remote history (only if the remote content is disposable and you approve):**

```bash
git push --force-with-lease origin main
```

`--force-with-lease` refuses to overwrite if someone else pushed in the meantime. Do not use plain
`--force`.

## 4. Enable GitHub Pages

1. Open **https://github.com/yoredream03-ux/SKILLEFOREG-PRO/settings/pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Save. No branch/folder selection is needed; the workflow uploads the artifact.

If the setting is not visible, the repository may need to be public or the account plan must allow
Pages for private repositories.

## 5. Run the deployment

The workflow runs automatically on every push to `main`. To run it manually:

1. Open **Actions → Deploy to GitHub Pages**.
2. Click **Run workflow**, choose `main`, and confirm.

Wait for both jobs (`build` and `deploy`) to turn green. The deployment URL is shown in the
`deploy` job summary.

## 6. Verify the live site

Open <https://yoredream03-ux.github.io/SKILLEFOREG-PRO/> and check:

- The home page loads with styles and icons (no blank screen).
- Navigation works: Marketplace, My Skills, Builder, Community, Analytics, Copy, Settings.
- A deep link loads directly, e.g.
  <https://yoredream03-ux.github.io/SKILLEFOREG-PRO/marketplace>.
- An unknown path renders the in-app 404, e.g.
  <https://yoredream03-ux.github.io/SKILLEFOREG-PRO/does-not-exist>.
- `https://yoredream03-ux.github.io/SKILLEFOREG-PRO/sitemap.xml` and `robots.txt` return 200.
- Browser devtools show no failed asset requests.

## 7. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Blank page, asset 404s | Wrong base path | Re-run `npm run build:pages`; confirm the log prints `base: /SKILLEFOREG-PRO/` |
| Deep link shows GitHub's 404 | `dist/404.html` missing | Ensure the build ran `scripts/create-404.mjs`; check the artifact |
| `404.html` loads but the app shows 404 for a valid route | Router basename missing | Confirm `src/App.tsx` passes `import.meta.env.BASE_URL` |
| Workflow cannot deploy | Pages source is not “GitHub Actions” | Change it in **Settings → Pages** |
| Workflow permission error | Missing `pages: write` / `id-token: write` | Keep the permissions block from `deploy-pages.yml` |
| Manifest/icons 404 | Absolute manifest paths | Keep `./` paths in `public/site.webmanifest` |
| CSP/HSTS headers missing | GitHub Pages ignores `_headers` | Expected; use Cloudflare Pages/Vercel if those headers are required |

## 8. Custom domain (optional)

1. Add a `public/CNAME` file containing the domain, or set it in **Settings → Pages → Custom domain**.
2. Create the DNS record GitHub shows (usually a `CNAME` for `www` or `A`/`AAAA` for the apex).
3. Enable **Enforce HTTPS** once the certificate is issued.
4. If the site moves to a domain root, rebuild with `VITE_BASE_PATH=/` (or let
   `scripts/build-pages.sh` use `/` for a `<owner>.github.io` repository).

## 9. Notes and limits

- GitHub Pages serves static files only. There is no backend, auth, payments or cloud sync.
- GitHub Pages does **not** support custom response headers, so the CSP/HSTS/frame protections in
  `public/_headers` and `vercel.json` do not apply there.
- `dist/` is generated and git-ignored. Deployment uses the Actions artifact, not a committed
  build folder.
- The Android/Capacitor files are legacy and outside this website release. The Android workflow is
  manual-only and does not run on web changes.
