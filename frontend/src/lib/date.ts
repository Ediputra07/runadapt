// Laravel dapat mengirim tanggal kalender atau tengah malam WIB dalam bentuk ISO UTC.
function indonesianDate(style: 'short' | 'long') {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: style,
    day: 'numeric',
    month: style,
    year: 'numeric',
  })
}

const shortDate = indonesianDate('short')
const longDate = indonesianDate('long')

export function formatDateId(value: string, style: 'short' | 'long' = 'short'): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return (style === 'long' ? longDate : shortDate).format(date)
}
