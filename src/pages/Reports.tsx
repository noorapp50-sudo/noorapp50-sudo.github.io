import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Download } from 'lucide-react'
import { ApiError, adminClasses, adminReports, type ClassRow, type ReportStudent } from '../lib/api'
import { toArabic } from '../lib/date'
import ClassPicker from '../components/ClassPicker'

export default function Reports({ onExpired }: { onExpired: () => void }) {
  const [classes, setClasses] = useState<ClassRow[]>([])
  const [classId, setClassId] = useState('')
  const [students, setStudents] = useState<ReportStudent[] | null>(null)
  const [err, setErr] = useState('')

  const fail = useCallback(
    (e: any) => {
      if (e instanceof ApiError) {
        onExpired()
        return true
      }
      setErr(e.message)
      return false
    },
    [onExpired]
  )

  useEffect(() => {
    adminClasses()
      .then((c) => {
        setClasses(c)
        if (c.length) setClassId(c[0].id)
      })
      .catch(fail)
  }, [fail])

  const seq = useRef(0)
  useEffect(() => {
    if (!classId) return
    const id = ++seq.current
    setStudents(null)
    setErr('')
    adminReports(classId)
      .then((r) => {
        if (id === seq.current) setStudents(r)
      })
      .catch((e) => {
        if (id === seq.current) fail(e)
      })
  }, [classId, fail])

  const rows = (students || []).map((s) => {
    const total = s.absent_days * 7 + s.excused + s.skipping + s.present
    return { ...s, pct: total ? Math.round((100 * s.present) / total) : null }
  })

  const exportCsv = () => {
    let csv = `\ufeffرقم,الاسم,أيام حضور,أيام غياب,حصص تزويغ,أذونات,المواظبة\n`
    rows.forEach((r, i) => {
      csv += `${i + 1},"${r.name}",${r.present_days},${r.absent_days},${r.skipping},${r.excused},${r.pct === null ? '' : r.pct + '%'}\n`
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `تقرير-غياب-${classId}.csv`
    a.click()
  }

  const totalAbsent = rows.reduce((n, r) => n + r.absent_days, 0)
  const withPct = rows.filter((r) => r.pct !== null)
  const avg = withPct.length ? Math.round(withPct.reduce((n, r) => n + (r.pct as number), 0) / withPct.length) : null

  return (
    <div className="space-y-4">
      <div className="page-head">
        <div className="ph-title">تقارير الحضور</div>
        <div className="ph-sub">آخر ٣٠ يوم — مباشر من قاعدة البيانات</div>
      </div>

      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card p-4 md:p-5">
        <ClassPicker classes={classes} value={classId} onChange={setClassId} counts={Object.fromEntries(classes.map((c) => [c.id, c.student_count]))} />

        <div className="flex flex-wrap gap-2 items-center my-4">
          <button onClick={exportCsv} disabled={!students} className="btn-navy !py-3 !text-[13px]">
            <Download className="w-4 h-4" /> تصدير CSV
          </button>
        </div>

        {err && (
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-300 text-[13px] font-bold rounded-2xl p-3">
            {err}
          </div>
        )}

        {!students && !err && (
          <div className="space-y-2 py-1" aria-busy="true">
            <div className="grid grid-cols-3 gap-2 mb-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skl h-[58px]" />
              ))}
            </div>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skl h-[44px]" style={{ opacity: 1 - i * 0.13 }} />
            ))}
          </div>
        )}

        {students && rows.length > 0 && (
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            <div className="tile text-center !p-3">
              <div className="tile-num t1">{toArabic(rows.length)}</div>
              <div className="tile-label">طالب</div>
            </div>
            <div className="tile text-center !p-3">
              <div className="tile-num text-red-500 dark:text-red-400">{toArabic(totalAbsent)}</div>
              <div className="tile-label">يوم غياب</div>
            </div>
            <div className="tile text-center !p-3">
              <div className="tile-num num text-emerald-600 dark:text-emerald-400">{avg === null ? '—' : `${toArabic(avg)}٪`}</div>
              <div className="tile-label">متوسط المواظبة</div>
            </div>
          </div>
        )}

        {students && (
          <>
            <div className="md:hidden space-y-2.5">
              {rows.map((r, i) => (
                <div key={r.id} className="card !rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[12px] t3 font-bold">{i + 1}</span>
                    <span className="font-extrabold text-[13px] t1 flex-1">{r.name}</span>
                    <span className="num text-[12px] font-extrabold text-emerald-600 dark:text-emerald-400">
                      {r.pct === null ? '—' : `${toArabic(r.pct)}٪`}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    {([
                      ['يوم حضور', r.present_days, 'text-emerald-600 dark:text-emerald-400'],
                      ['يوم غياب', r.absent_days, 'text-red-500 dark:text-red-400'],
                      ['تزويغ', r.skipping, 'text-violet-600 dark:text-violet-400'],
                      ['إذن', r.excused, 'text-amber-600 dark:text-amber-400']
                    ] as const).map(([label, value, cls]) => (
                      <div key={label} className="soft rounded-xl py-2">
                        <div className={`text-[16px] font-extrabold ${cls}`}>{toArabic(value)}</div>
                        <div className="text-[9px] font-bold t3">{label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {rows.length === 0 && <p className="text-center text-sm font-bold t3 py-8">مفيش طلاب في الفصل ده لسه.</p>}
            </div>

            <div className="hidden md:block overflow-auto rounded-2xl border hair max-h-[58vh] overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }} dir="rtl">
              <table className="border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    <th className="sticky top-0 right-0 z-20 bg-navy text-white text-[12px] font-bold py-2.5 px-3 text-right min-w-[150px]">اسم الطالب</th>
                    {['أيام حضور', 'أيام غياب', 'حصص تزويغ', 'أذونات', 'المواظبة'].map((h) => (
                      <th key={h} className="sticky top-0 z-10 bg-navy text-white text-[12px] md:text-[12px] font-bold py-2.5 px-1 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-[#16233f]">
                      <td className="sticky right-0 z-10 bg-white dark:bg-[#121e38] shadow-[-4px_0_8px_-4px_rgba(22,48,94,.15)] py-2.5 px-3 font-bold whitespace-nowrap text-[12px] border-t hair t1">
                        <span className="text-[9px] t3 font-bold ml-1">{i + 1}</span> {r.name}
                      </td>
                      <td className="text-center font-extrabold text-emerald-600 dark:text-emerald-400 border-t hair">{toArabic(r.present_days)}</td>
                      <td className="text-center font-extrabold text-red-500 dark:text-red-400 border-t hair">{toArabic(r.absent_days)}</td>
                      <td className="text-center font-extrabold text-violet-600 dark:text-violet-400 border-t hair">{toArabic(r.skipping)}</td>
                      <td className="text-center font-extrabold text-amber-600 dark:text-amber-400 border-t hair">{toArabic(r.excused)}</td>
                      <td className="text-center border-t hair">
                        <span className="num text-[12px] font-extrabold soft t1 rounded-full px-2.5 py-0.5">
                          {r.pct === null ? '—' : `${toArabic(r.pct)}٪`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 && <p className="text-center text-sm font-bold t3 py-8">مفيش طلاب في الفصل ده لسه.</p>}
            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}
