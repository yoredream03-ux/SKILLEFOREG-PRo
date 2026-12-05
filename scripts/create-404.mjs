import { access, copyFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const dist = resolve('dist')
const index = resolve(dist, 'index.html')

await access(index)
await copyFile(index, resolve(dist, '404.html'))

console.log('pages: created dist/404.html (SPA deep-link fallback)')
