import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, CircleAlert, Clock3 } from 'lucide-react'
import { ApiError, adminClasses, adminDeleteStudent, adminListStudents, type ClassRow, type StudentRow } from '../lib/api'
import ClassPicker from '../components/ClassPicker'

function ago(iso: string) {
  const t = new Date(iso).getTime()
  const mins = Math.floor((Date.now() - t) / 60000)
  if (mins < 2) return 'دلوقتي'
  if (mins < 60) return `من ${mins} دقيقة`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `من ${hours} ساعة`
  const days = Math.floor(hours / 24)
  return days === 1 ? 'إمبارح' : days < 30 ? `من ${days} يوم` : new Date(iso).toLocaleDateString('ar-EG')
}

export default function Students({ onExpired }: { onExpired: () => void }) {
  const [classes, setClasses] = useState<ClassRow[]>([])
  const [classId, setClassId] = useState('')
  const [rows, setRows] = useState<StudentRow[] | null>(null)
  const [err, setErr] = useState('')
  const [deleting, setDeleting] = useState('')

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

  const reload = useCallback(() => {
    if (!classId) return
    adminListStudents(classId).then(setRows).catch(() => {})
  }, [classId])

  useEffect(() => {
    if (!classId) return
    setRows(null)
    setErr('')
    adminListStudents(classId).then(setRows).catch(fail)
  }, [classId, fail])

  const remove = async (s: StudentRow) => {
    if (!confirm(`حذف ${s.name} نهائيًا؟ حضوره كله هيتمسح.`)) return
    setDeleting(s.id)
    try {
      await adminDeleteStudent(s.id)
      reload()
      adminClasses(true).then(setClasses).catch(() => {})
    } catch (e) {
      fail(e)
    }
    setDeleting('')
  }

  const loggedIn = (rows || []).filter((s) => s.last_login_at).length

  return (
    <div className="space-y-4">
      <div className="page-head">
        <div className="ph-title">الطلاب</div>
        <div className="ph-sub">الكشف كامل بالأسماء والأكواد — ومين دخل الموقع فعلًا ومين لسه</div>
      </div>

      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.03 }} className="card p-4 md:p-5">
        <ClassPicker classes={classes} value={classId} onChange={setClassId} counts={Object.fromEntries(classes.map((c) => [c.id, c.student_count]))} />
      </motion.div>

      {err && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-300 text-[13px] font-bold rounded-2xl p-3">
          {err}
        </div>
      )}

      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 }} className="card p-4 md:p-5">
        <h3 className="h-sec">
          <Check className="w-4 h-4 text-gold-deep" /> كشف الطلاب
          <span className="h-note">{rows ? `${rows.length} طالب` : ''}</span>
        </h3>

        {rows && rows.length > 0 && (
          <div className="flex items-center gap-2 soft rounded-2xl px-4 py-3 mb-3">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-[13px] font-extrabold t1">
              {loggedIn} من {rows.length} دخلوا الموقع
            </span>
            <span className="text-[12px] font-bold t3">— الباقي لسه ما دخلوش</span>
          </div>
        )}

        {!rows && (
          <div className="space-y-2 py-1" aria-busy="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skl h-[56px]" style={{ opacity: 1 - i * 0.13 }} />
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2">
          {(rows || []).map((s, i) => (
            <div key={s.id} className="rowline !p-3">
              <span className="text-[12px] t3 font-bold w-6 text-center shrink-0">{s.row_no ?? i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-[13px] leading-6 t1">{s.name}</div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-[12px] t2 tracking-widest" dir="ltr">
                    {s.code}
                  </span>
                  {s.last_login_at ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 rounded-full px-2 py-0.5">
                      <Check className="w-3 h-3" /> دخل الموقع · {ago(s.last_login_at)}
                    </span>
                  ) : s.has_credentials ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 rounded-full px-2 py-0.5">
                      <Clock3 className="w-3 h-3" /> عنده بياناته — لسه ما دخلش
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 rounded-full px-2 py-0.5">
                      <CircleAlert className="w-3 h-3" /> لسه متعملوش دخول
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          {rows && rows.length === 0 && (
            <p className="text-center text-sm font-bold t3 py-8">الفصل ده فاضي لسه. ضيف طلاب من صفحة "حسابي".</p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
