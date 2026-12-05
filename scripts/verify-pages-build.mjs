import { access, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { currentBase, siteOrigin } from './pages-utils.mjs'

const dist = resolve('dist')
const base = currentBase()
const origin = siteOrigin()

const checks = []
const pass = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail })

async function exists(path) {
  try {
    await access(resolve(dist, path))
    return true
  } catch {
    return false
  }
}

async function read(path) {
  return readFile(resolve(dist, path), 'utf8')
}

const index = await read('index.html')
const fallback = await read('404.html')
const manifest = JSON.parse(await read('site.webmanifest'))
const sitemap = await read('sitemap.xml')
const robots = await read('robots.txt')

pass('dist/index.html exists', await exists('index.html'))
pass('dist/404.html exists', await exists('404.html'))
pass('404.html matches index.html', fallback === index)
pass('dist/sitemap.xml exists', await exists('sitemap.xml'))
pass('dist/robots.txt exists', await exists('robots.txt'))
pass('dist/.nojekyll exists', await exists('.nojekyll'))
pass('dist/site.webmanifest exists', await exists('site.webmanifest'))
pass('no unreplaced %BASE_URL% token', !index.includes('%BASE_URL%'))
pass('no localhost URLs in index.html', !index.includes('localhost'))
pass(
  'sitemap uses the deployed base path',
  sitemap.includes(`${origin}${base}`),
  `${origin}${base}`,
)
pass('robots.txt points at the sitemap', robots.includes(`Sitemap: ${origin}${base}sitemap.xml`))
pass('manifest start_url is relative', !manifest.start_url?.startsWith('/'))
pass('manifest scope is relative', !manifest.scope?.startsWith('/'))
pass('manifest id is relative', !manifest.id?.startsWith('/'))

for (const icon of manifest.icons ?? []) {
  pass(`manifest icon ${icon.src} exists`, await exists(icon.src.replace(/^\.\//, '')))
}

const localRefs = [...index.matchAll(/(?:src|href)="([^"]+)"/g)]
  .map((match) => match[1])
  .filter((ref) => ref.startsWith('/'))

pass('index.html has local asset references', localRefs.length > 0)
for (const ref of localRefs) {
  pass(`reference ${ref} uses the base path`, ref.startsWith(base))
  pass(`reference ${ref} exists in dist`, await exists(ref.slice(base.length)))
}

pass(
  'og:image is base-aware PNG',
  index.includes(`content="${base}og-cover.png"`) && (await exists('og-cover.png')),
)

const failed = checks.filter((check) => !check.ok)
for (const check of checks) {
  console.log(`${check.ok ? 'PASS' : 'FAIL'} ${check.name}${check.detail ? ` (${check.detail})` : ''}`)
}

if (failed.length > 0) {
  console.error(`\npages build verification failed: ${failed.length} check(s)`)
  process.exit(1)
}

console.log(`\npages build verification passed: ${checks.length} checks (base ${base})`)
