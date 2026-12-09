// Arabic date/number helpers and attendance mark logic (shared by every page).
export const periods = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة']
export const dayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
export const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

const LRM = '\u200e'
const RLM = '\u200f'
const arabicDigits = ['١', '٢', '٣', '٤', '٥']

export type Mark = 'p' | 'a' | 'e' | 's' | 'x'

export const toArabic = (n: number | string): string =>
  String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])

export const classLabel = (grade: number, section: number): string =>
  `${LRM}${arabicDigits[grade - 1] ?? toArabic(grade)}/${arabicDigits[section - 1] ?? toArabic(section)}${RLM}`

export const validClass = (grade: number, section: number): boolean =>
  grade >= 1 && grade <= arabicDigits.length && section >= 1 && section <= arabicDigits.length

/** Friday and Saturday are the weekend — no attendance is recorded on them. */
export const isWeekend = (day: string): boolean => {
  const d = new Date(day + 'T12:00:00').getDay()
  return d === 5 || d === 6
}

export const statusLabels: Record<Mark, string> = {
  p: 'حاضر',
  a: 'غائب',
  e: 'إذن',
  s: 'تزويغ',
  x: 'لم يُسجَّل'
}
export const statusOrder: Mark[] = ['p', 'a', 'e', 's', 'x']

export const cycleMark = (mark: Mark): Mark =>
  statusOrder[(statusOrder.indexOf(mark) + 1) % statusOrder.length]

/** One summary mark for a whole day: absent wins, then permission, skip, present. */
export const dayMark = (marks: string[]): Mark =>
  marks.includes('a') ? 'a' : marks.includes('e') ? 'e' : marks.includes('s') ? 's' : marks.includes('p') ? 'p' : 'x'

export const toggleMark = (grid: Mark[][], row: number, col: number): Mark[][] => {
  const next = grid.map((r) => r.slice())
  next[row][col] = cycleMark(next[row][col])
  return next
}

/** A permission covers the rest of the day from the period it starts in. */
export const fillExcused = (row: Mark[]): Mark[] => {
  const next = row.slice()
  const first = next.indexOf('e')
  if (first >= 0) for (let i = first + 1; i < 7; i++) next[i] = 'e'
  return next
}

export const todayISO = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const emptyRow = (): Mark[] => Array(7).fill('x') as Mark[]
