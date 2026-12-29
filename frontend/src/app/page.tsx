import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, CalendarDays, ChevronRight, Activity, ClipboardCheck, Timer, Route, Trophy, HeartPulse, RefreshCw } from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { BrandLogo } from '@/components/ui/BrandLogo'

const features = [
  [CalendarDays, 'Rencana latihan', 'Pilih tujuan, pengalaman, dan berapa kali kamu bisa berlari dalam seminggu.'],
  [ClipboardCheck, 'Check-in harian', 'Catat tidur, kelelahan, nyeri, dan waktu yang kamu punya sebelum latihan.'],
  [Activity, 'Penyesuaian sesi', 'Lihat perubahan jarak atau durasi latihan beserta alasannya setelah check-in dan lari.'],
] as const

const paths = [
  [Trophy, 'Kompetisi', 'Latih kecepatan dan daya tahan untuk persiapan lomba.'],
  [HeartPulse, 'Health', 'Bangun kebiasaan lari dengan jadwal yang sesuai rutinitasmu.'],
  [RefreshCw, 'Recovery', 'Kembali berlatih secara bertahap setelah mendapat izin tenaga kesehatan.'],
] as const

export default function LandingPage() {
  return (
    <div id="beranda" className="landing">
      <Navbar />
      <main>
        <section className="running-hero" aria-labelledby="headline">
          <Image src="/runner.webp" alt="" width={1536} height={1024} unoptimized preload className="hero-image" />
          <div className="site-wrap hero-inner">
            <div className="hero-copy">
              <p className="sport-kicker">Pelatih lari adaptif</p>
              <h1 id="headline">Berlari sesuai<br /><em>ritme tubuhmu.</em></h1>
              <p className="hero-description">Dapatkan rencana lari yang mengikuti kondisi harianmu. Catat setiap sesi dan pantau progres mingguanmu.</p>
              <div className="hero-actions">
                <Link href="/signup" className="site-cta">Mulai sekarang <ArrowRight size={19} aria-hidden /></Link>
                <a href="#cara-kerja" className="site-cta site-ghost">Cara kerja <ChevronRight size={18} aria-hidden /></a>
              </div>
            </div>
            <div className="session-preview">
              <div className="flex items-center gap-3">
                <span className="preview-icon"><Activity size={22} aria-hidden /></span>
                <div><p className="text-xs font-semibold text-white/80">Contoh sesi</p>
                  <strong className="text-lg">Easy Run</strong>
                </div>
              </div>
              <div className="preview-data">
                <span><Route size={17} aria-hidden />2 km</span>
                <span><Timer size={17} aria-hidden />20 menit</span>
              </div>
            </div>
          </div>
        </section>
        <section id="fitur" className="site-section site-wrap">
          <p className="sport-kicker">Fitur utama</p>
          <h2>Satu tempat untuk mengatur latihan.</h2>
          <div className="benefits">
            {features.map(([Icon, name, description]) => (
              <article key={name}>
                <Icon size={26} aria-hidden />
                <div><h3>{name}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
        </section>
        <section id="cara-kerja" className="bg-white">
          <div className="site-section site-wrap grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="sport-kicker">Cara kerja</p>
              <h2>Dari jadwal ke catatan lari.</h2>
              <p>Isi profilmu untuk mendapat rencana empat minggu. Sebelum berlari, isi check-in harian. Setelah berlari, catat jarak, durasi, dan tingkat usahamu.</p>
              <a href="#jalur-tujuan" className="site-inline-link">Lihat jalur latihan <ArrowRight size={18} aria-hidden /></a>
            </div>
            <div className="how-example">
              <span className="text-sm font-bold text-accent">Contoh penyesuaian</span>
              <h3>Sesi berikutnya lebih ringan</h3>
              <p>Dua lari terakhir terasa berat. RunAdapt mengurangi target durasi sesi berikutnya sebesar 20%.</p>
              <div className="flex flex-wrap items-center gap-4 text-2xl font-extrabold">
                <span className="text-white/75">30 menit</span><ArrowRight aria-hidden /><span className="text-accent">24 menit</span>
              </div>
            </div>
          </div>
        </section>
        <section id="jalur-tujuan" className="site-section site-wrap">
          <p className="sport-kicker">Jalur latihan</p>
          <h2>Apa tujuan larimu?</h2>
          <div className="benefits">
            {paths.map(([Icon, name, description]) => (
              <article key={name}>
                <Icon size={26} aria-hidden />
                <div><h3>{name}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
          <Link className="site-cta mt-8" href="/signup">Buat rencana lari <ArrowRight size={19} aria-hidden /></Link>
        </section>
      </main>
      <footer id="tentang" className="bg-primary text-white">
        <div className="site-wrap flex flex-wrap items-start justify-between gap-6 py-12">
          <div className="max-w-lg space-y-4">
            <BrandLogo theme="dark" href="#beranda" size="lg" />
            <p className="text-sm leading-relaxed text-white/80">RunAdapt adalah pelatih lari berbasis aturan. Sistem ini bukan alat medis. Konsultasikan nyeri yang berlanjut kepada tenaga kesehatan.</p>
          </div>
          <div className="flex gap-6">
            <Link className="site-navlink" href="/signin">Masuk</Link>
            <a className="site-navlink" href="#beranda">Kembali ke atas ↑</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
