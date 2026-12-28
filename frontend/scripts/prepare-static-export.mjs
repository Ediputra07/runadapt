import { copyFileSync, existsSync, readdirSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Di Windows, Next bisa mengekspor __next.signup/__PAGE__.txt, sedangkan
// prefetch <Link> meminta __next.signup.__PAGE__.txt di direktori rute.
const out = fileURLToPath(new URL('../out/', import.meta.url))
for (const entry of readdirSync(out, { recursive: true })) {
  const file = join(out, entry)
  const segment = dirname(file)
  if (basename(file) !== '__PAGE__.txt' || !basename(segment).startsWith('__next.')) continue

  const flat = segment + '.__PAGE__.txt'
  if (!existsSync(flat)) copyFileSync(file, flat)
}
