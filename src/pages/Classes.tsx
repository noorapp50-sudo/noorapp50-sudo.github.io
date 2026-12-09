import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCheck, LayoutGrid, ListChecks, Save } from 'lucide-react'
import {
  ApiError,
  adminClassDay,
  adminClasses,
  adminSaveMarks,
  clearCache,
  type ClassRow
} from '../lib/api'
import { fillExcused, isWeekend, periods, statusLabels, toggleMark, todayISO, type Mark } from '../lib/date'
import ClassPicker from '../components/ClassPicker'
import DateSel from '../components/DateSel'
import { MarkButton } from '../components/MarkButton'

const ORDER: Mark[] = ['p', 'a', 'e', 's', 'x']

export default function Classes({ onExpired }: { onExpired: () => void }) {
  const [classes, setClasses] = useState<ClassRow[]>([])
  const [classId, setClassId] = useState('')
  const [students, setStudents] = useState<{ id: string; name: string }[]>([])
  const [date, setDate] = useState(() => todayISO())
  const [marks, setMarks] = useState<Record<string, Mark[]>>({})
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(true)
  const [err, setErr] = useState('')
  const [toast, setToast] = useState('')
  const [mode, setMode] = useState<'period' | 'grid'>('period')
  const [period, setPeriod] = useState(0)

  const fail = useCallback(
    (e: any) => {
      if (e instanceof ApiError) {
        onExpired()
        return true
      }
      setErr('مشكلة: ' + e.message)
      return false
    },
    [onExpired]
  )

  useEffect(() => {
    adminClasses()
      .then((rows) => {
        setClasses(rows)
        if (rows.length) setClassId(rows[0].id)
      })
      .catch((e) => {
        if (!fail(e)) setErr('مشكلة في تحميل الفصول: ' + e.message)
      })
  }, [fail])

  const reqId = useRef(0)
  useEffect(() => {
    if (!classId) return
    const id = ++reqId.current
    setBusy(true)
    setErr('')
    adminClassDay(classId, date)
      .then((day) => {
        if (id !== reqId.current) return
        setStudents(day.students)
        const next: Record<string, Mark[]> = {}
        day.students.forEach((s) => {
          const row: Mark[] = Array(7).fill('x') as Mark[]
          Object.entries(s.marks || {}).forEach(([p, v]) => {
            row[Number(p) - 1] = v as Mark
          })
          next[s.id] = row
        })
        setMarks(next)
        setDirty(false)
        setBusy(false)
      })
      .catch((e) => {
        if (id === reqId.current) {
          fail(e)
          setBusy(false)
        }
      })
  }, [classId, date, fail])

  const ids = students.map((s) => s.id)
  const grid = ids.map((id) => marks[id] || (Array(7).fill('x') as Mark[]))

  const toggle = (row: number, col: number) => {
    const next = toggleMark(grid, row, col)
    const mapped: Record<string, Mark[]> = {}
    ids.forEach((id, i) => {
      mapped[id] = next[i]
    })
    setMarks(mapped)
    setDirty(true)
  }

  const allPresent = () => {
    const next: Record<string, Mark[]> = {}
    if (mode === 'period') {
      ids.forEach((id) => {
        const row = (marks[id] || (Array(7).fill('x') as Mark[])).slice()
        row[period] = 'p'
        next[id] = row
      })
      say(`الكل حاضر في الحصة ${periods[period]}`)
    } else {
      ids.forEach((id) => {
        next[id] = Array(7).fill('p') as Mark[]
      })
      say('تم تحديد الكل حاضر')
    }
    setMarks(next)
    setDirty(true)
  }

  const save = async () => {
    setBusy(true)
    try {
      const rows: { student_id: string; day: string; period: number; status: Mark }[] = []
      ids.forEach((id) => {
        fillExcused(marks[id] || (Array(7).fill('x') as Mark[])).forEach((status, i) =>
          rows.push({ student_id: id, day: date, period: i + 1, status })
        )
      })
      await adminSaveMarks(rows)
      setDirty(false)
      say('اتحفظ في قاعدة البيانات ✓')
    } catch (e) {
      if (!fail(e)) setErr('الحفظ فشل: ' + (e as Error).message)
    }
    setBusy(false)
  }

  const say = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2200)
  }

  const touched = ids.filter((id) => (marks[id] || []).some((m) => m !== 'x')).length
  const today = todayISO()
  const yesterday = (() => {
    const d = new Date()
    d.setDate(d.getDate() - 1)
    return d.toISOString().slice(0, 10)
  })()
  const isPast = date < today
  const isFuture = date > today
  const weekend = isWeekend(date)
  const blocked = isFuture || weekend

  return (
    <div className="space-y-4">
      <div className="page-head">
        <div className="ph-title">تسجيل الحضور</div>
        <div className="ph-sub">اختار الفصل واليوم، واضغط على العلامة عشان تغيّرها — وبعدين حفظ</div>
      </div>

      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card p-4 md:p-5">
        <div className="flex flex-wrap gap-2 items-center mb-4">
          <button onClick={() => setDate(today)} className={`chip ${date === today ? 'on' : ''}`}>النهارده</button>
          <button onClick={() => setDate(yesterday)} className={`chip ${date === yesterday ? 'on' : ''}`}>إمبارح</button>
          <div className="flex-1 min-w-[130px] lg:flex-none">
            <DateSel value={date} onChange={setDate} />
          </div>
          {isPast && (
            <span className="text-[12px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-full px-2.5 py-1">
              بتعدّل يوم فات
            </span>
          )}
          {isFuture && (
            <span className="text-[12px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 rounded-full px-2.5 py-1">
              يوم لسه ما جاش
            </span>
          )}
          {weekend && (
            <span className="text-[12px] font-bold t3 soft border hair rounded-full px-2.5 py-1">أجازة أسبوعية</span>
          )}
        </div>

        <ClassPicker
          classes={classes}
          value={classId}
          onChange={setClassId}
          counts={Object.fromEntries(classes.map((c) => [c.id, c.student_count]))}
        />

        {!err && !blocked && students.length > 0 && (
          <div className={`flex items-center gap-1.5 overflow-x-auto md:overflow-x-visible md:flex-wrap pb-2 mb-1 mt-4 -mx-1 px-1 transition-opacity ${busy ? 'opacity-40 pointer-events-none' : ''}`}>
            <span className="shrink-0 text-[12px] font-bold bg-navy text-white rounded-full px-3 py-1.5">{students.length} طالب</span>
            {periods.map((p, i) => (
              <span key={p} className="shrink-0 text-[12px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 rounded-full px-2.5 py-1.5">
                {p}: {ids.reduce((n, id) => n + +((marks[id] || [])[i] === 'p'), 0)} حاضر
              </span>
            ))}
          </div>
        )}

        {isFuture && !weekend && (
          <div className="bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 text-sky-700 dark:text-sky-300 text-[13px] font-bold rounded-2xl p-4 my-3 text-center">
            اليوم ده لسه ما جاش — التسجيل بيبدأ يومها. اختار النهارده أو يوم فات.
          </div>
        )}

        {weekend && (
          <div className="soft border hair t2 text-[13px] font-bold rounded-2xl p-4 my-3 text-center">
            الجمعة والسبت أجازة أسبوعية — مفيش تسجيل حضور فيهم. الدراسة من الحد للخميس بس.
          </div>
        )}

        {!blocked && (
          <div className="grid grid-cols-2 gap-1 p-1 soft rounded-2xl my-3 lg:max-w-xl lg:mx-auto lg:w-full">
            {([
              ['period', 'تسجيل سريع بالحصة', ListChecks],
              ['grid', 'الكشف الكامل', LayoutGrid]
            ] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setMode(id)}
                className={`relative flex items-center justify-center gap-1.5 py-3 rounded-xl text-[13px] font-bold transition-colors ${mode === id ? 't1' : 't3'}`}
              >
                {mode === id && <motion.span layoutId="mode-pill-db" className="absolute inset-0 bg-white dark:bg-[#121e38] rounded-xl shadow-sm border hair" />}
                <Icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>
        )}

        {err && (
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-300 text-[13px] font-bold rounded-2xl p-3 mb-3">
            {err}
          </div>
        )}

        {busy && (
          <div className="space-y-2 py-1" aria-busy="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skl h-[52px]" style={{ opacity: 1 - i * 0.13 }} />
            ))}
          </div>
        )}

        {!busy && !err && !blocked && mode === 'period' && (
          <>
            <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 -mx-1 px-1">
              {periods.map((p, i) => (
                <button key={p} onClick={() => setPeriod(i)} className={`chip shrink-0 ${period === i ? 'on' : ''}`}>
                  {p}
                </button>
              ))}
            </div>
            <div className="rounded-2xl border hair divide-y divide-slate-100 dark:divide-[#1c2b50] max-h-[52vh] overflow-y-auto overscroll-contain xl:max-w-4xl xl:mx-auto">
              {students.map((s, i) => (
                <div key={s.id} className="flex items-center gap-3 py-2 px-3 hover:bg-slate-50 dark:hover:bg-[#16233f]">
                  <span className="text-[12px] t3 font-bold w-6 text-center shrink-0">{i + 1}</span>
                  <span className="flex-1 font-bold text-[13px] leading-6 t1">{s.name}</span>
                  <MarkButton big mark={(marks[s.id] || (Array(7).fill('x') as Mark[]))[period]} onClick={() => toggle(i, period)} />
                </div>
              ))}
              {students.length === 0 && (
                <p className="text-center text-sm font-bold t3 py-8">مفيش طلاب في الفصل ده لسه. ضيفهم من صفحة "حسابي".</p>
              )}
            </div>
          </>
        )}

        {!busy && !err && !blocked && mode === 'grid' && (
          <>
            <p className="md:hidden text-[12px] font-bold t3 -mb-1">الحصص مرقّمة ١ لحد ٧ بالترتيب من الأولى للسابعة</p>
            <div className="md:hidden space-y-2 max-h-[56vh] overflow-y-auto overscroll-contain">
              {students.map((s, i) => (
                <div key={s.id} className="rounded-2xl border hair p-2.5">
                  <div className="font-bold text-[13px] leading-6 t1 mb-2">
                    <span className="text-[12px] t3 font-bold ml-1">{i + 1}</span> {s.name}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {periods.map((p, c) => (
                      <div key={p} className="flex flex-col items-center gap-1 min-w-0">
                        <span className="text-[13px] font-bold t3 leading-4 num" title={p} aria-label={p}>
                          {String(c + 1).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])}
                        </span>
                        <MarkButton small mark={(marks[s.id] || (Array(7).fill('x') as Mark[]))[c]} onClick={() => toggle(i, c)} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {students.length === 0 && <p className="text-center text-sm font-bold t3 py-8">مفيش طلاب في الفصل ده لسه.</p>}
            </div>
            <div className="hidden md:block overflow-auto rounded-2xl border hair max-h-[52vh] overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }} dir="rtl">
              <table className="border-separate border-spacing-0 text-sm" style={{ minWidth: 620 }}>
                <thead>
                  <tr>
                    <th className="sticky top-0 right-0 z-20 bg-navy text-white text-[12px] font-bold py-2.5 px-3 text-right min-w-[150px]">اسم الطالب</th>
                    {periods.map((p) => (
                      <th key={p} className="sticky top-0 z-10 bg-navy text-white text-[12px] font-bold py-2.5 px-1 min-w-[44px]">
                        {p}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-[#16233f]">
                      <td className="sticky right-0 z-10 bg-white dark:bg-[#121e38] shadow-[-4px_0_8px_-4px_rgba(22,48,94,.15)] py-1.5 px-3 font-bold whitespace-nowrap text-[12px] border-t hair t1">
                        <span className="text-[9px] t3 font-bold ml-1">{i + 1}</span> {s.name}
                      </td>
                      {(marks[s.id] || (Array(7).fill('x') as Mark[])).map((m, c) => (
                        <td key={c} className="text-center py-1.5 border-t hair">
                          <MarkButton small mark={m} onClick={() => toggle(i, c)} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {!blocked && (
          <div className="flex items-center gap-2 mt-4">
            <span className="text-[12px] font-bold t3 flex-1">
              {touched} من {students.length} اتسجلوا{dirty ? ' — تغييرات مش محفوظة' : ''}
            </span>
            <button onClick={allPresent} className="btn-ghost">
              <CheckCheck className="w-4 h-4" /> الكل حاضر
            </button>
            <button
              onClick={save}
              disabled={busy}
              className="flex items-center gap-1.5 font-extrabold text-[13px] bg-emerald-600 text-white rounded-xl px-5 py-2.5 active:scale-95 transition shadow-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> حفظ
            </button>
          </div>
        )}

        {!blocked && (
          <div className="flex gap-3 mt-4 text-[12px] font-bold t2 flex-wrap">
            {ORDER.map((m) => (
              <span key={m} className="flex items-center gap-1.5">
                <i className={`mk mk-${m} w-4 h-4 !rounded-md`} /> {statusLabels[m]}
              </span>
            ))}
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="toast">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
