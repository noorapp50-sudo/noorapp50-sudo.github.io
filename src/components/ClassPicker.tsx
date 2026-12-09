import { classLabel, validClass } from '../lib/date'
import type { ClassRow } from '../lib/api'

const GRADE_NAMES: Record<number, string> = { 1: 'الأول الثانوي', 2: 'الثاني الثانوي' }

export default function ClassPicker({
  classes,
  value,
  onChange,
  counts
}: {
  classes: ClassRow[]
  value: string
  onChange: (id: string) => void
  counts?: Record<string, number>
}) {
  const grades = [...new Set(classes.map((c) => c.grade))].sort((a, b) => a - b)
  return (
    <div className="space-y-2.5" role="radiogroup" aria-label="اختر الفصل">
      {grades.map((grade) => (
        <div key={grade}>
          <div className="text-[12px] font-bold t3 mb-1.5">
            {GRADE_NAMES[grade] || (grade === 0 ? 'تجريبي' : `الصف ${grade}`)}
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2">
            {classes
              .filter((c) => c.grade === grade)
              .map((c) => {
                const on = c.id === value
                return (
                  <button
                    key={c.id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => onChange(c.id)}
                    className={`rounded-2xl border-2 py-2.5 px-0.5 flex flex-col items-center gap-1 transition-all active:scale-95 ${c.grade === 0 ? 'col-span-full' : ''} ${on ? 'bg-navy text-white border-navy shadow-[0_8px_18px_-8px_rgba(14,33,68,.5)]' : 'bg-white t1 hair hover:border-navy/40 dark:bg-[#121e38]'}`}
                  >
                    <span className="text-[17px] font-extrabold leading-5 max-w-full px-1 text-center break-normal">
                      {(c.grade === 0 || !validClass(c.grade, c.section)) && c.name ? c.name : classLabel(c.grade, c.section)}
                    </span>
                    {counts && counts[c.id] != null && (
                      <span className={`text-[12px] font-semibold leading-3 ${on ? 'text-blue-200' : 't3'}`}>
                        {counts[c.id]} طالب
                      </span>
                    )}
                  </button>
                )
              })}
          </div>
        </div>
      ))}
    </div>
  )
}
