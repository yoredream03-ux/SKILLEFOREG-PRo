import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { PUBLIC_ROUTES, currentBase, siteOrigin } from './pages-utils.mjs'

const dist = resolve('dist')
const base = currentBase()
const origin = siteOrigin()
const lastmod = new Date().toISOString().slice(0, 10)

const urls = PUBLIC_ROUTES.map((route) => {
  const path = route ? `${base}${route}` : base
  const changefreq = route === '' ? 'weekly' : 'monthly'
  return [
    '  <url>',
    `    <loc>${origin}${path}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    '  </url>',
  ].join('\n')
})

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls,
  '</urlset>',
  '',
].join('\n')

const robots = [
  'User-agent: *',
  'Allow: /',
  '',
  `Sitemap: ${origin}${base}sitemap.xml`,
  '',
].join('\n')

await mkdir(dist, { recursive: true })
await writeFile(resolve(dist, 'sitemap.xml'), sitemap)
await writeFile(resolve(dist, 'robots.txt'), robots)

console.log(`pages: wrote dist/sitemap.xml (${PUBLIC_ROUTES.length} URLs) for ${origin}${base}`)
