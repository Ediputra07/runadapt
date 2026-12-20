import Link from 'next/link'
import {
  ArrowRight,
  Calendar,
  Activity,
  ClipboardCheck,
  SlidersHorizontal,
  TrendingUp,
  PenLine,
  Trophy,
  HeartPulse,
  RefreshCw,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { Badge } from '@/components/ui/Badge'

const problems = [
  {
    code: '01',
    title: 'Rencana latihan yang tidak selalu sesuai kondisi pengguna',
    detail: 'Program statis tetap memaksakan intensitas tinggi meski tubuh sedang lelah atau kurang tidur.',
  },
  {
    code: '02',
    title: 'Kesulitan menjaga konsistensi latihan',
    detail: 'Jadwal yang kaku membuat pelari mudah kehilangan ritme saat ada sesi yang terlewat.',
  },
  {
    code: '03',
    title: 'Kurangnya evaluasi kondisi harian',
    detail: 'Keputusan latihan sering diambil tanpa mempertimbangkan kelelahan, nyeri, dan waktu tersedia.',
  },
  {
    code: '04',
    title: 'Sulit memahami perkembangan latihan',
    detail: 'Data aktivitas tersebar tanpa ringkasan kepatuhan rencana dan alasan penyesuaian program.',
  },
]

const features = [
  {
    icon: Calendar,
    tag: 'Perencanaan',
    title: 'Personalized Training Plan',
    description:
      'Rencana latihan lari beberapa minggu yang disusun berdasarkan jalur tujuan, level awal, dan ketersediaan jadwal pengguna.',
  },
  {
    icon: Activity,
    tag: 'Integrasi Utama',
    title: 'Strava Integration',
    description:
      'Sinkronisasi data aktivitas lari dari akun Strava pengguna setelah otorisasi diberikan, termasuk dukungan sinkronisasi manual.',
  },
  {
    icon: ClipboardCheck,
    tag: 'Evaluasi Harian',
    title: 'Daily Check-in',
    description:
      'Isian singkat harian mengenai kualitas tidur, tingkat kelelahan, rasa nyeri, dan waktu tersedia sebelum menjalankan sesi latihan.',
  },
  {
    icon: SlidersHorizontal,
    tag: 'Rule-Based Engine',
    title: 'Adaptive Training',
    description:
      'Penyesuaian beban latihan berbasis aturan (naik, tahan, deload, atau regresi) disertai alasan yang transparan dan mudah dipahami.',
  },
  {
    icon: TrendingUp,
    tag: 'Analitik Progres',
    title: 'Progress Monitoring',
    description:
      'Pemantauan ringkasan sesi, tren latihan, dan tingkat kepatuhan terhadap rencana mingguan dalam satu dasbor terstruktur.',
  },
  {
    icon: PenLine,
    tag: 'Pencatatan Alternatif',
    title: 'Manual Activity Entry',
    description:
      'Pencatatan sesi lari secara manual (jarak, durasi, dan RPE) sebagai cadangan apabila Strava sedang tidak digunakan.',
  },
]

const workflowSteps = [
  {
    step: '01',
    title: 'Tentukan tujuan lari',
    description: 'Pilih jalur tujuan utama: Kompetisi, Health, atau Recovery sesuai fokus latihanmu.',
  },
  {
    step: '02',
    title: 'Lengkapi profil dan preferensi latihan',
    description: 'Atur level awal, jadwal hari latihan, serta keterbatasan yang perlu diperhatikan.',
  },
  {
    step: '03',
    title: 'Hubungkan Strava atau gunakan pencatatan manual',
    description: 'Tarik aktivitas lari dari Strava sebagai sumber utama atau catat sesi secara manual.',
  },
  {
    step: '04',
    title: 'Isi Daily Check-in',
    description: 'Laporkan kondisi tidur, kelelahan, nyeri, dan waktu tersedia sebelum berlatih.',
  },
  {
    step: '05',
    title: 'Ikuti rencana latihan yang disesuaikan',
    description: 'Terima penyesuaian beban berbasis aturan beserta alasan yang tercatat jelas.',
  },
]

const goalPaths = [
  {
    icon: Trophy,
    name: 'Kompetisi',
    focus: 'Performa & Lomba',
    description:
      'Untuk pelari yang mengejar target performa dan persiapan lomba, mencakup fokus kecepatan (5K, 10K) serta daya tahan jalan raya maupun trail.',
    highlights: ['Persiapan target lomba', 'Latihan terstruktur bertahap', 'Pemantauan konsistensi pace & volume'],
  },
  {
    icon: HeartPulse,
    name: 'Health',
    focus: 'Kebiasaan & Kebugaran',
    description:
      'Untuk membangun kebiasaan berlari yang konsisten, memulai dari nol, dan meningkatkan kebugaran kardiovaskular secara terukur.',
    highlights: ['Membangun rutinitas mingguan', 'Peningkatan volume bertahap', 'Menjaga keberlanjutan latihan'],
  },
  {
    icon: RefreshCw,
    name: 'Recovery',
    focus: 'Pemulihan Bertahap',
    description:
      'Untuk kembali berlatih secara bertahap setelah jeda atau pemulihan cedera ringan dengan pengawasan intensitas rendah.',
    highlights: ['Beban latihan terkendali', 'Prioritas sinyal nyeri & kelelahan', 'Penurunan beban otomatis saat kondisi menurun'],
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#181D1B]">
      <Navbar />

      <main>
        {/* 1. HERO SECTION */}
        <section
          id="beranda"
          className="bg-[#132620] text-white pt-28 pb-20 lg:pt-36 lg:pb-24 px-4 sm:px-6 lg:px-8 border-b border-[#1F3A31]"
        >
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#1C362D] border border-[#2B4B40] mb-6">
                <span className="w-2 h-2 rounded-full bg-[#A8D63B]" />
                <span className="text-xs font-semibold uppercase tracking-widest text-[#C8D3CE]">
                  Adaptive Running Coach Berbasis Aturan
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white mb-6">
                Latihan Lebih Cerdas.{' '}
                <span className="text-[#A8D63B]">Berlari Lebih Terarah.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#C8D3CE] max-w-2xl leading-relaxed mb-9">
                Rencana latihan lari yang menyesuaikan tujuan dan kondisi tubuhmu. Pantau
                perkembangan, evaluasi kesiapan, dan dapatkan rekomendasi latihan yang lebih terarah.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 bg-[#A8D63B] text-[#132620] font-semibold px-6 py-3.5 rounded-sm hover:bg-[#97C42E] transition-colors text-sm sm:text-base"
                >
                  Mulai Sekarang
                  <ArrowRight size={17} />
                </Link>
                <a
                  href="#cara-kerja"
                  className="inline-flex items-center justify-center border border-[#35594C] text-white font-medium px-6 py-3.5 rounded-sm hover:bg-[#1C362D] transition-colors text-sm sm:text-base"
                >
                  Pelajari Cara Kerja
                </a>
              </div>
            </div>

            {/* Hero Visual: Sport Technology Architecture Schematic */}
            <div className="lg:col-span-5">
              <div className="bg-[#193029] border border-[#2B4B40] rounded-sm p-6">
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#2B4B40]">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#A8D63B]">
                    Sistem Adaptasi RunAdapt
                  </span>
                  <span className="text-[11px] font-medium text-[#8FA199]">
                    Rule-Based Logic
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="bg-[#132620] border border-[#2B4B40] rounded-sm p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#8FA199] font-semibold mb-1">
                      1. Input Aktivitas
                    </p>
                    <p className="text-sm font-semibold text-white">
                      Integrasi Strava &amp; Pencatatan Manual
                    </p>
                    <p className="text-xs text-[#A3B3AC] mt-1">
                      Data jarak, durasi, dan RPE sesi lari menjadi dasar evaluasi beban latihan.
                    </p>
                  </div>

                  <div className="bg-[#132620] border border-[#2B4B40] rounded-sm p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#8FA199] font-semibold mb-1">
                      2. Kondisi Harian
                    </p>
                    <p className="text-sm font-semibold text-white">
                      Daily Check-in Kesiapan Tubuh
                    </p>
                    <p className="text-xs text-[#A3B3AC] mt-1">
                      Evaluasi tidur, tingkat kelelahan, rasa nyeri, dan waktu yang tersedia.
                    </p>
                  </div>

                  <div className="bg-[#132620] border border-[#A8D63B]/50 rounded-sm p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#A8D63B] font-semibold mb-2">
                      3. Keputusan Penyesuaian Terukur
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                      {['Naik', 'Tahan', 'Deload', 'Regresi'].map((status) => (
                        <div
                          key={status}
                          className="py-1.5 px-2 rounded-sm bg-[#1C362D] border border-[#2B4B40] text-xs font-semibold text-white"
                        >
                          {status}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. PROBLEM & SOLUTION */}
        <section id="tentang" className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#E4E7E2] bg-white">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#646E69] mb-3">
                Mengapa RunAdapt
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#132620] leading-tight mb-5">
                Dari Program Statis Menuju Latihan yang Responsif.
              </h2>
              <p className="text-sm sm:text-base text-[#646E69] leading-relaxed mb-6">
                RunAdapt dirancang untuk menjembatani rencana latihan lari dengan kondisi fisik
                nyata sehari-hari. Alih-alih memaksakan jadwal yang kaku, sistem menggabungkan data
                aktivitas Strava atau input manual dengan Daily Check-in untuk menyesuaikan intensitas
                secara berbasis aturan.
              </p>
              <div className="p-4 bg-[#F7F8F5] border border-[#E4E7E2] rounded-sm flex items-start gap-3">
                <ShieldAlert size={18} className="text-[#132620] shrink-0 mt-0.5" />
                <p className="text-xs text-[#646E69] leading-relaxed">
                  RunAdapt bukan alat medis dan tidak memberikan diagnosis kesehatan. Penyesuaian
                  rencana bertujuan membantu manajemen beban latihan secara aman dan terstruktur.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 border-t border-[#E4E7E2] divide-y divide-[#E4E7E2]">
              {problems.map((item) => (
                <div key={item.code} className="py-5 flex gap-5 items-start">
                  <span className="tabular-nums text-xs font-bold text-[#646E69] bg-[#F7F8F5] border border-[#E4E7E2] px-2.5 py-1 rounded-sm shrink-0 mt-0.5">
                    {item.code}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#132620] mb-1">{item.title}</h3>
                    <p className="text-sm text-[#646E69] leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. FITUR UTAMA */}
        <section id="fitur" className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#E4E7E2]">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-bold uppercase tracking-widest text-[#646E69] mb-3">
                Kapabilitas Sistem
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#132620] mb-3">
                Dirancang Sesuai Kebutuhan Pelari
              </h2>
              <p className="text-sm sm:text-base text-[#646E69] leading-relaxed">
                Seluruh modul RunAdapt difokuskan untuk membantu perencanaan, pencatatan, evaluasi
                harian, dan penyesuaian program lari yang dapat dipertanggungjawabkan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#E4E7E2] bg-white">
              {features.map((feat) => {
                const Icon = feat.icon
                return (
                  <div
                    key={feat.title}
                    className="p-7 border-r border-b border-[#E4E7E2] flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="w-10 h-10 rounded-sm bg-[#132620] flex items-center justify-center text-[#A8D63B]">
                          <Icon size={19} />
                        </div>
                        <Badge variant="neutral">{feat.tag}</Badge>
                      </div>
                      <h3 className="text-lg font-bold text-[#132620] mb-2">{feat.title}</h3>
                      <p className="text-sm text-[#646E69] leading-relaxed">{feat.description}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* 4. CARA KERJA */}
        <section id="cara-kerja" className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#132620] text-white">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-bold uppercase tracking-widest text-[#A8D63B] mb-3">
                Alur Penggunaan
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
                Cara Kerja RunAdapt
              </h2>
              <p className="text-sm sm:text-base text-[#A3B3AC] leading-relaxed">
                Lima langkah terstruktur dari penentuan target hingga penyesuaian program harian.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {workflowSteps.map((item) => (
                <div
                  key={item.step}
                  className="border-t-2 border-[#A8D63B] pt-5 flex flex-col gap-2.5"
                >
                  <span className="tabular-nums text-xs font-bold tracking-widest text-[#A8D63B]">
                    LANGKAH {item.step}
                  </span>
                  <h3 className="text-base font-bold text-white leading-snug">{item.title}</h3>
                  <p className="text-sm text-[#A3B3AC] leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. GOAL PATHS */}
        <section id="jalur-tujuan" className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#E4E7E2] bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-bold uppercase tracking-widest text-[#646E69] mb-3">
                Jalur Tujuan Latihan
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#132620] mb-3">
                Tiga Jalur Utama Sesuai Fokusmu
              </h2>
              <p className="text-sm sm:text-base text-[#646E69] leading-relaxed">
                Pilih satu jalur tujuan saat onboarding sebagai fondasi penyusunan rencana latihanmu.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {goalPaths.map((path) => {
                const Icon = path.icon
                return (
                  <div
                    key={path.name}
                    className="border border-[#E4E7E2] rounded-sm p-7 bg-[#F7F8F5] flex flex-col justify-between gap-6"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="w-10 h-10 rounded-sm bg-[#132620] flex items-center justify-center text-[#A8D63B]">
                          <Icon size={19} />
                        </div>
                        <Badge variant="accent">{path.focus}</Badge>
                      </div>
                      <h3 className="text-xl font-bold text-[#132620] mb-2">{path.name}</h3>
                      <p className="text-sm text-[#646E69] leading-relaxed mb-5">
                        {path.description}
                      </p>
                    </div>
                    <ul className="flex flex-col gap-2 pt-4 border-t border-[#E4E7E2]">
                      {path.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-2 text-xs font-medium text-[#181D1B]">
                          <CheckCircle2 size={14} className="text-[#15803D] shrink-0 mt-0.5" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* 6. CLOSING CTA */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F7F8F5]">
          <div className="max-w-4xl mx-auto bg-[#132620] text-white rounded-sm p-8 sm:p-12 flex flex-col md:flex-row md:items-center md:justify-between gap-8 border border-[#1F3A31]">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
                Mulai Perjalanan Lari yang Lebih Terarah.
              </h2>
              <p className="text-sm sm:text-base text-[#C8D3CE] leading-relaxed">
                Buat akun RunAdapt, tentukan jalur tujuanmu, dan bangun kebiasaan latihan lari yang
                konsisten serta adaptif terhadap kondisi tubuhmu.
              </p>
            </div>
            <div className="shrink-0">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 bg-[#A8D63B] text-[#132620] font-semibold px-6 py-3.5 rounded-sm hover:bg-[#97C42E] transition-colors text-sm sm:text-base w-full md:w-auto"
              >
                Daftar Sekarang
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 7. FOOTER */}
      <footer className="bg-white border-t border-[#E4E7E2] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#E4E7E2]">
          <div className="md:col-span-5">
            <BrandLogo href="#beranda" theme="light" size="md" />
            <p className="text-sm text-[#646E69] mt-3 max-w-sm leading-relaxed">
              Sistem pelatih lari adaptif berbasis web dengan integrasi Strava, pencatatan manual,
              Daily Check-in, dan mesin adaptasi berbasis aturan.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-bold uppercase tracking-widest text-[#132620] mb-3">
              Navigasi
            </p>
            <ul className="flex flex-col gap-2 text-sm text-[#646E69]">
              <li>
                <a href="#beranda" className="hover:text-[#132620] transition-colors">
                  Beranda
                </a>
              </li>
              <li>
                <a href="#fitur" className="hover:text-[#132620] transition-colors">
                  Fitur
                </a>
              </li>
              <li>
                <a href="#cara-kerja" className="hover:text-[#132620] transition-colors">
                  Cara Kerja
                </a>
              </li>
              <li>
                <a href="#tentang" className="hover:text-[#132620] transition-colors">
                  Tentang
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#132620] mb-3">
              Informasi Produk
            </p>
            <ul className="flex flex-col gap-2 text-sm text-[#646E69]">
              <li>Jalur Tujuan: Kompetisi, Health, Recovery</li>
              <li>Sumber Aktivitas: Strava &amp; Input Manual</li>
              <li>Catatan: Bukan perangkat medis atau diagnosis klinis</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#646E69]">
          <p>&copy; {new Date().getFullYear()} RunAdapt. Seluruh hak cipta dilindungi.</p>
          <div className="flex items-center gap-5">
            <Link href="/signin" className="hover:text-[#132620] transition-colors">
              Masuk
            </Link>
            <Link href="/signup" className="hover:text-[#132620] transition-colors">
              Daftar
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
