'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { BrandLogo } from '@/components/ui/BrandLogo'

const sections = [
  ['Beranda', '#beranda'],
  ['Fitur', '#fitur'],
  ['Cara kerja', '#cara-kerja'],
  ['Jalur latihan', '#jalur-tujuan'],
  ['Tentang', '#tentang'],
]

export function Navbar() {
  const sheet = useRef<HTMLDialogElement>(null)

  return (
    <header className="site-header">
      <div className="site-wrap flex h-full items-center justify-between gap-4">
        <BrandLogo href="#beranda" theme="dark" size="lg" />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Bagian beranda">
          {sections.map(([label, href]) => (
            <a key={href} href={href} className="site-navlink">{label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link className="site-navlink" href="/signin">Masuk</Link>
          <Link className="site-cta hidden sm:inline-flex" href="/signup">
            Daftar <ArrowUpRight size={17} aria-hidden />
          </Link>
          <button type="button" onClick={() => sheet.current?.showModal()} aria-haspopup="dialog"
            className="grid size-11 place-items-center rounded-full bg-white/10 lg:hidden" aria-label="Buka menu">
            <Menu size={22} />
          </button>
        </div>
      </div>
      <dialog ref={sheet} aria-label="Menu RunAdapt" className="site-sheet"
        onClick={event => { if (event.target === event.currentTarget) sheet.current?.close() }}>
        <nav className="grid gap-1" aria-label="Menu ponsel">
          <div className="flex items-center justify-between">
            <strong className="text-xl">Menu</strong>
            <button className="grid size-12 place-items-center rounded-full" aria-label="Tutup menu"
              onClick={() => sheet.current?.close()}><X size={23} /></button>
          </div>
          <Link className="flex min-h-12 items-center font-semibold" href="/signin" onClick={() => sheet.current?.close()}>Masuk</Link>
          {sections.map(([label, href]) => (
            <a key={href} href={href} onClick={() => sheet.current?.close()}
              className="flex min-h-12 items-center justify-between border-b border-border font-semibold">
              {label}<ArrowUpRight size={17} aria-hidden />
            </a>
          ))}
          <Link className="site-cta mt-4" href="/signup" onClick={() => sheet.current?.close()}>Daftar gratis</Link>
        </nav>
      </dialog>
    </header>
  )
}
