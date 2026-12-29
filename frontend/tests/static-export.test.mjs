import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, sep } from 'node:path'
import { test } from 'node:test'
import { formatDateId } from '../src/lib/date.ts'

test('semua halaman statis punya data navigasi di URL yang digunakan Next Link', () => {
  // Uji out/ langsung. Fallback Nginx dapat menyembunyikan berkas hilang di balik HTTP 200.
  const pages = readdirSync('out', { recursive: true })
    .filter((file) => basename(file) === 'index.html' && file !== join('404', 'index.html'))
    .map((file) => dirname(join('out', file)))
  assert.ok(pages.includes(join('out', 'signup')))
  for (const dir of pages) {
    const segment = relative('out', dir).split(sep).join('.')
    const page = segment ? `__next.${segment}.__PAGE__.txt` : '__next.__PAGE__.txt'
    for (const name of ['__next._tree.txt', page, 'index.txt']) {
      const file = join(dir, name)
      assert.ok(existsSync(file), file)
      assert.match(readFileSync(file, 'utf8'), /^[0-9a-f]*:/i, file)
    }
  }
})

test('tanggal rencana dalam WIB sama untuk tanggal kalender dan timestamp Laravel', () => {
  const iso = '2026-12-28T17:00:00.000000Z'
  assert.equal(formatDateId(iso, 'long'), 'Selasa, 29 Desember 2026')
  assert.equal(formatDateId('2026-12-29'), formatDateId(iso))
  assert.equal(formatDateId('2026-12-31T17:00:00Z', 'long'), 'Jumat, 1 Januari 2027')
  assert.equal(formatDateId('invalid'), '—')
})
