import { access, copyFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { PUBLIC_ROUTES } from './pages-utils.mjs'

const dist = resolve('dist')
const index = resolve(dist, 'index.html')

await access(index)
await copyFile(index, resolve(dist, '404.html'))
console.log('pages: created dist/404.html (SPA deep-link fallback)')

// GitHub Pages returns 404 for unknown paths and only serves 404.html, so a
// direct visit (or refresh) on a client-side route would carry a 404 status.
// Emit a real index.html per public route so deep links answer 200 while the
// React router still renders the right page.
for (const route of PUBLIC_ROUTES) {
  if (!route) continue
  const target = resolve(dist, route, 'index.html')
  await mkdir(dirname(target), { recursive: true })
  await copyFile(index, target)
}
console.log(`pages: created ${PUBLIC_ROUTES.length - 1} route entry points`)
