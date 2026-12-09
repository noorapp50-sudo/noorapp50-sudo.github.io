import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, FileText, LogOut, Palette, Trash2, UserCog, UserRound } from 'lucide-react'
import { adminDeleteAdmin, adminExport, adminListAdmins, type AdminRow, type Session } from '../lib/api'
import { DevicesCard, SizePicker, ThemePicker } from '../components/AccountBits'
import RevealCard, { type CredRow } from '../components/RevealCard'

export default function Account({
  session,
  onLogout,
  onExpired
}: {
  session: Session
  onLogout: () => void
  onExpired: () => void
}) {
  const [err] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [adminList, setAdminList] = useState<{ me: string; admins: AdminRow[] } | null>(null)
  const [forbidden, setForbidden] = useState(false)
  const [reveal, setReveal] = useState<{ title: string; rows: CredRow[] } | null>(null)

  const say = (msg: string) => {
    setNote(msg)
    setTimeout(() => setNote(''), 2500)
  }
  const guard = (e: any) => (e.message === 'invalid_session' ? (onExpired(), 'x') : e.message)

  useEffect(() => {
    adminListAdmins()
      .then(setAdminList)
      .catch((e) => {
        if (e.message === 'forbidden') setForbidden(true)
      })
  }, [])

  const removeAdmin = async (a: AdminRow) => {
    if (!confirm(`حذف الأدمن "${a.name}"؟`)) return
    try {
      await adminDeleteAdmin(a.id)
      say('اتحذف ✓')
      adminListAdmins().then(setAdminList).catch(() => {})
    } catch (e) {
      const m = guard(e)
      if (m !== 'x') say('حصل خطأ: ' + m)
    }
  }

  const backup = async () => {
    setBusy(true)
    try {
      const json = await adminExport()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
      a.download = `نسخة-احتياطية-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      say('اتصدّرت النسخة الاحتياطية ✓')
    } catch (e) {
      const m = guard(e)
      if (m !== 'x') say('حصل خطأ: ' + m)
    }
    setBusy(false)
  }

  const card = 'card p-5'
  const sec = 'h-sec'

  return (
    <div className="w-full space-y-4 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-4 lg:items-start">
      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`${card} lg:col-span-2`}>
        <div className="flex items-center gap-3 mb-5">
          <span className="w-12 h-12 rounded-2xl bg-navy/5 dark:bg-white/5 text-navy dark:text-gold flex items-center justify-center">
            <UserRound className="w-6 h-6" />
          </span>
          <div className="flex-1">
            <div className="font-extrabold t1">{session.name}</div>
            <div className="text-xs font-bold t3">
              أدمن — كود: <span dir="ltr">{session.code}</span>
            </div>
          </div>
          <button onClick={onLogout} className="flex items-center gap-1.5 text-xs font-extrabold text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-950/40 rounded-xl px-3 py-2">
            <LogOut className="w-3.5 h-3.5" /> خروج
          </button>
        </div>
        <h3 className={sec}>
          <Palette className="w-4 h-4 text-gold-deep" /> شكل التطبيق
        </h3>
        <ThemePicker />
        <h3 className={`${sec} mt-5`}>حجم العرض والخط</h3>
        <SizePicker />
      </motion.div>

      {err && (
        <div className="lg:col-span-2 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-300 text-[13px] font-bold rounded-2xl p-3">
          {err}
        </div>
      )}
      {note && (
        <div className="lg:col-span-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-[13px] font-bold rounded-2xl p-3">
          {note}
        </div>
      )}

      <AnimatePresence>
        {reveal && <RevealCard title={reveal.title} rows={reveal.rows} onClose={() => setReveal(null)} />}
      </AnimatePresence>

      {!forbidden && (
        <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.11 }} className={card}>
          <h3 className={sec}>
            <UserCog className="w-4 h-4 text-gold-deep" /> الأدمن
          </h3>
          <div className="space-y-2 mb-3">
            {(adminList?.admins || []).map((a) => (
              <div key={a.id} className="flex items-center gap-2 soft rounded-2xl px-4 py-3">
                <span className="flex-1 text-[13px] font-bold t1">
                  {a.name}
                  {a.id === adminList?.me ? ' (إنت)' : ''}
                </span>
                <span className="font-extrabold text-[12px] t1 tracking-widest" dir="ltr">
                  {a.code}
                </span>
                {a.id !== adminList?.me && (
                  <button onClick={() => removeAdmin(a)} className="text-red-400 hover:text-red-600 p-1" aria-label="حذف">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <DevicesCard />

      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.14 }} className={card}>
        <h3 className={sec}>
          <FileText className="w-4 h-4 text-gold-deep" /> نسخة احتياطية
        </h3>
        <p className="text-[12px] font-bold t3 mb-3">تنزيل كل بيانات الطلاب والحضور في ملف JSON محفوظ عندك.</p>
        <button
          onClick={backup}
          disabled={busy}
          className="flex items-center gap-2 font-extrabold text-sm bg-emerald-600 text-white rounded-xl px-5 py-3 active:scale-95 transition disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> تصدير كل البيانات
        </button>
      </motion.div>
    </div>
  )
}
