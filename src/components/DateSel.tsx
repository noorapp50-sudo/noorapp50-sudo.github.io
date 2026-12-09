import { months } from '../lib/date'

const inputCls = 'input !py-2 !px-2 !text-[12px] !rounded-xl !w-auto'

export default function DateSel({
  value,
  onChange,
  className
}: {
  value: string
  onChange: (v: string) => void
  className?: string
}) {
  const [y, m, d] = (value || '').split('-').map(Number)
  const now = new Date().getFullYear()
  const year = y || now
  const month = m || 1
  const day = d || 1
  const years: number[] = []
  for (let i = now - 3; i <= now + 1; i++) years.push(i)
  const daysInMonth = new Date(year, month, 0).getDate()

  const commit = (yy: number, mm: number, dd: number) => {
    const max = new Date(yy, mm, 0).getDate()
    const safe = Math.min(Math.max(dd, 1), max)
    onChange(`${yy}-${String(mm).padStart(2, '0')}-${String(safe).padStart(2, '0')}`)
  }

  return (
    <span dir="ltr" className={`inline-flex gap-1 items-center ${className || ''}`}>
      <select className={inputCls} value={day} onChange={(e) => commit(year, month, +e.target.value)} aria-label="اليوم">
        {Array.from({ length: daysInMonth }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {i + 1}
          </option>
        ))}
      </select>
      <select className={inputCls} value={month} onChange={(e) => commit(year, +e.target.value, day)} aria-label="الشهر">
        {months.map((name, i) => (
          <option key={i + 1} value={i + 1}>
            {name}
          </option>
        ))}
      </select>
      <select className={inputCls} value={year} onChange={(e) => commit(+e.target.value, month, day)} aria-label="السنة">
        {years.map((y2) => (
          <option key={y2} value={y2}>
            {y2}
          </option>
        ))}
      </select>
    </span>
  )
}
