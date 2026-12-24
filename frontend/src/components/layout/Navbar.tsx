'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { BrandLogo } from '@/components/ui/BrandLogo'

const navLinks = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Fitur', href: '#fitur' },
  { label: 'Cara Kerja', href: '#cara-kerja' },
  { label: 'Tentang', href: '#tentang' },
]

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#132620] border-b border-[#1F3A31]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <BrandLogo href="#beranda" theme="dark" size="md" />

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Navigasi Utama">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-[#C8D3CE] hover:text-[#A8D63B] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/signin"
              className="text-sm font-medium text-white hover:text-[#A8D63B] transition-colors px-4 py-2"
            >
              Masuk
            </Link>
            <Link
              href="/signup"
              className="text-sm bg-[#A8D63B] text-[#132620] font-semibold px-5 py-2.5 rounded-sm hover:bg-[#97C42E] transition-colors"
            >
              Daftar
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button
            type="button"
            className="md:hidden text-white p-2 rounded-sm hover:bg-[#1C362D] transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <nav
          className="md:hidden bg-[#132620] border-t border-[#1F3A31] px-4 py-4 flex flex-col gap-2"
          aria-label="Navigasi Mobile"
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-[#C8D3CE] hover:text-white py-2.5 px-2 rounded-sm hover:bg-[#1C362D] transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <hr className="border-[#1F3A31] my-1" />
          <Link
            href="/signin"
            className="text-sm font-medium text-white py-2.5 px-2 rounded-sm hover:bg-[#1C362D] transition-colors"
            onClick={() => setIsOpen(false)}
          >
            Masuk
          </Link>
          <Link
            href="/signup"
            className="text-sm bg-[#A8D63B] text-[#132620] font-semibold px-5 py-3 rounded-sm text-center hover:bg-[#97C42E] transition-colors mt-1"
            onClick={() => setIsOpen(false)}
          >
            Daftar
          </Link>
        </nav>
      )}
    </header>
  )
}
