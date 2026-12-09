import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, CalendarDays, KeyRound, Languages, ListOrdered, LogOut, Palette, UserRound } from 'lucide-react'
import { ApiError, studentPortal, type PortalInfo, type Session } from '../lib/api'
import { dayMark, dayNames, months, periods, statusLabels, toArabic, todayISO, type Mark } from '../lib/date'
import { SizePicker, ThemePicker } from '../components/AccountBits'
import { MarkBadge } from '../components/MarkButton'

function usePortal(onExpired: () => void) {
  const [info, setInfo] = useState<PortalInfo | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let live = true
    studentPortal()
      .then((d) => {
        if (live) setInfo(d)
      })
      .catch((e) => {
        if (!live) return
        if (e instanceof ApiError) onExpired()
        else setErr('مشكلة في التحميل: ' + e.message)
      })
    return () => {
      live = false
    }
  }, [onExpired])
  return { info, err }
}

function Skeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <div className="skl h-[120px]" />
      <div className="grid grid-cols-2 gap-3">
        <div className="skl h-[86px]" />
        <div className="skl h-[86px]" />
        <div className="skl h-[86px]" />
        <div className="skl h-[86px]" />
      </div>
    </div>
  )
}

function ErrBox({ err }: { err: string }) {
  return (
    <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-300 text-[13px] font-bold rounded-2xl p-4">
      {err}
    </div>
  )
}

function Ring({ pct }: { pct: number }) {
  const C = 2 * Math.PI * 52
  return (
    <div className="relative w-[7.5rem] h-[7.5rem]">
      <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90">
        <circle cx="64" cy="64" r={52} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="11" />
        <motion.circle
          cx="64"
          cy="64"
          r={52}
          fill="none"
          stroke="url(#ringGold)"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - pct / 100) }}
          transition={{ duration: 1.1, ease: 'easeOut', delay: 0.3 }}
        />
        <defs>
          <linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f3d97e" />
            <stop offset="100%" stopColor="#d4af37" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[26px] leading-7 font-extrabold text-white num">{toArabic(pct)}٪</span>
        <span className="text-[12px] font-semibold text-blue-200/70">نسبة المواظبة</span>
      </div>
    </div>
  )
}

function Hero({ session, info, pct }: { session: Session; info: PortalInfo | null; pct: number }) {
  return (
    <motion.div
      initial={{ y: 14, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="relative overflow-hidden rounded-3xl hero-navy p-5 md:p-6 shadow-[0_20px_45px_-20px_rgba(15,34,71,.6)]"
    >
      <div className="absolute inset-0 hero-art pointer-events-none" style={{ backgroundImage: 'url(/bg-hero-student.webp)' }} />
      <div className="absolute -bottom-24 -left-20 w-64 h-64 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(212,175,55,.14), transparent 65%)' }} />
      <div className="relative flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="font-extrabold text-white text-[19px] leading-8">{info?.name || session.name}</h2>
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="glass rounded-full px-3 py-1 text-[12px] font-bold text-blue-100 inline-flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-gold" /> {info?.class_name || session.class_name}
            </span>
            {info?.language && (
              <span className="glass rounded-full px-3 py-1 text-[12px] font-bold text-blue-100 inline-flex items-center gap-1">
                <Languages className="w-3 h-3 text-gold" /> اللغة الثانية: {info.language}
              </span>
            )}
            {info?.row_no != null && (
              <span className="glass rounded-full px-3 py-1 text-[12px] font-bold text-blue-100 inline-flex items-center gap-1">
                <ListOrdered className="w-3 h-3 text-gold" /> رقم الكشف: {toArabic(info.row_no)}
              </span>
            )}
            <span className="glass rounded-full px-3 py-1 text-[12px] font-bold text-blue-100 inline-flex items-center gap-1">
              <KeyRound className="w-3 h-3 text-gold" /> الكود: <span dir="ltr">{session.code}</span>
            </span>
          </div>
        </div>
        {info && <Ring pct={pct} />}
      </div>
    </motion.div>
  )
}

function Home({ session, info, err }: { session: Session; info: PortalInfo | null; err: string }) {
  const s = info?.summary
  const totalDays = (s?.present_days || 0) + (s?.absent_days || 0) + (s?.excused_days || 0)
  const pct = totalDays ? Math.round((100 * (s?.present_days || 0)) / totalDays) : 0
  const today = Array(7).fill('x') as Mark[]
  if (info) info.attendance.filter((a) => a.day === todayISO()).forEach((a) => (today[a.period - 1] = a.status))
  const anyToday = today.some((m) => m !== 'x')
  const tiles = [
    { l: 'حضور', n: s?.present_days, unit: 'يوم', cls: 'text-emerald-600 dark:text-emerald-400' },
    { l: 'غياب', n: s?.absent_days, unit: 'يوم', cls: 'text-red-500 dark:text-red-400' },
    { l: 'إذن', n: s?.excused_days, unit: 'يوم', cls: 'text-amber-600 dark:text-amber-400' },
    { l: 'تزويغ', n: s?.skipping_marks, unit: 'مرة', cls: 'text-violet-600 dark:text-violet-400' }
  ]
  return (
    <div className="w-full space-y-4">
      <Hero session={session} info={info} pct={pct} />
      {err && <ErrBox err={err} />}
      {!info && !err && <Skeleton />}
      {info && s && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {tiles.map((t, i) => (
              <motion.div
                key={t.l}
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.06 + i * 0.05 }}
                className="tile text-center"
              >
                <div className={`tile-num ${t.cls}`}>{toArabic(t.n ?? 0)}</div>
                <div className="tile-label">{t.l}</div>
                <div className="tile-unit">{t.unit === 'يوم' ? 'بالأيام' : 'بعدد المرات'}</div>
              </motion.div>
            ))}
          </div>
          <p className="text-[12px] font-semibold t3 text-center -mt-1">الغياب والإذن بيتحسبوا باليوم — التزويغ بيتحسب بكل مرة</p>
          <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.28 }} className="card p-4">
            <h3 className="h-sec">
              <CalendarDays className="w-4 h-4 text-gold-deep" /> حضور النهارده
              <span className="h-note">{anyToday ? '' : 'لسه ماتسجلش'}</span>
            </h3>
            <div className="flex justify-between gap-1">
              {today.map((m, i) => (
                <MarkBadge key={i} mark={m} label={periods[i]} small />
              ))}
            </div>
          </motion.div>
        </>
      )}
    </div>
  )
}

function Days({ info }: { info: PortalInfo }) {
  const byDay: Record<string, Mark[]> = {}
  info.attendance.forEach((a) => {
    byDay[a.day] = byDay[a.day] || (Array(7).fill('x') as Mark[])
    byDay[a.day][a.period - 1] = a.status
  })
  const days = Object.keys(byDay).sort().reverse()
  return (
    <div className="w-full space-y-3">
      <div className="page-head">
        <div className="ph-title">كل الأيام</div>
        <div className="ph-sub">سجل حضورك يوم بيوم — أحدث يوم الأول</div>
      </div>
      {days.length === 0 && <p className="text-sm font-bold t3 text-center py-10">مفيش حضور مسجل لسه.</p>}
      {days.map((day, i) => {
        const d = new Date(day + 'T00:00:00')
        const mark = dayMark(byDay[day])
        return (
          <motion.div
            key={day}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: Math.min(i * 0.03, 0.3) }}
            className="card p-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[14px] font-extrabold t1">
                {dayNames[d.getDay()]} {toArabic(d.getDate())} {months[d.getMonth()]}
              </span>
              <span className={`mk mk-${mark} !rounded-full text-[12px] px-3 py-1 mr-auto`}>{statusLabels[mark]}</span>
            </div>
            <div className="flex justify-between gap-1">
              {byDay[day].map((m, c) => (
                <MarkBadge key={c} mark={m} label={toArabic(c + 1)} small />
              ))}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

function Times() {
  return (
    <div className="w-full space-y-4">
      <div className="page-head">
        <div className="ph-title">المواعيد</div>
        <div className="ph-sub">جداول التقييمات والفصل</div>
      </div>
      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card p-4">
        <h3 className="h-sec">جدول التقييمات الأسبوعية</h3>
        <a
          href="/jadwal-taqyeemat.jpg"
          target="_blank"
          rel="noopener"
          className="block"
          style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(212,175,55,.45)' }}
        >
          <img
            src="/jadwal-taqyeemat.webp"
            width={1600}
            height={686}
            loading="lazy"
            decoding="async"
            alt="جدول التقييمات الأسبوعية للصف الأول الثانوي"
            className="w-full h-auto block"
          />
        </a>
        <p className="text-[12px] font-semibold t3 text-center mt-2">اضغط على الصورة لتكبيرها</p>
        <a
          href="/jadwal-taqyeemat.jpg"
          download="جدول-التقييمات-الأسبوعية.jpg"
          className="font-extrabold text-[15px]"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: '12px',
            padding: '14px',
            borderRadius: '16px',
            background: 'linear-gradient(180deg,#f3d97e,#d4af37)',
            color: '#0e2144',
            textDecoration: 'none'
          }}
        >
          تحميل الصورة
        </a>
      </motion.div>
      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.08 }} className="card p-4">
        <h3 className="h-sec">جدول الفصل</h3>
        <div className="soft rounded-2xl px-4 py-8 text-center">
          <div className="text-[15px] font-extrabold t1">قريبًا</div>
          <div className="text-[12px] font-semibold t3 mt-1">هيتضاف جدول الفصل هنا بمجرد ما يجهز</div>
        </div>
      </motion.div>
    </div>
  )
}

function AccountTab({ session, info, onLogout }: { session: Session; info: PortalInfo | null; onLogout: () => void }) {
  const rows = [
    { Icon: UserRound, label: 'الاسم', value: info?.name || session.name },
    { Icon: BookOpen, label: 'الفصل', value: info?.class_name || session.class_name || '—' },
    { Icon: Languages, label: 'اللغة الثانية', value: info?.language || '—' },
    { Icon: ListOrdered, label: 'رقم الكشف', value: info?.row_no == null ? '—' : toArabic(info.row_no) },
    { Icon: KeyRound, label: 'الكود', value: <span dir="ltr">{session.code}</span> }
  ]
  return (
    <div className="w-full space-y-4">
      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card p-5">
        <h3 className="h-sec">
          <UserRound className="w-4 h-4 text-gold-deep" /> بياناتي
        </h3>
        <div className="space-y-2">
          {rows.map(({ Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 soft rounded-2xl px-4 py-3">
              <Icon className="w-4 h-4 text-gold-deep shrink-0" />
              <span className="text-[12px] font-bold t3 w-20 shrink-0">{label}</span>
              <span className="text-[13px] font-extrabold t1 flex-1">{value}</span>
            </div>
          ))}
        </div>
      </motion.div>
      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.06 }} className="card p-5">
        <h3 className="h-sec">
          <Palette className="w-4 h-4 text-gold-deep" /> شكل التطبيق
        </h3>
        <ThemePicker />
        <h3 className="h-sec mt-5">حجم العرض والخط</h3>
        <SizePicker />
      </motion.div>
      <motion.button
        initial={{ y: 14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        onClick={onLogout}
        className="w-full flex items-center justify-center gap-2 font-extrabold text-[15px] text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-2 border-red-100 dark:border-red-900 rounded-2xl py-4 active:scale-[.98] transition"
      >
        <LogOut className="w-4 h-4" /> تسجيل الخروج
      </motion.button>
    </div>
  )
}

export default function StudentPage({
  session,
  view,
  onLogout,
  onExpired
}: {
  session: Session
  view: string
  onLogout: () => void
  onExpired: () => void
}) {
  const { info, err } = usePortal(onExpired)
  if (view === 'times') return <Times />
  if (view === 'account') return <AccountTab session={session} info={info} onLogout={onLogout} />
  if (view === 'days')
    return err ? (
      <div className="max-w-md mx-auto">
        <ErrBox err={err} />
      </div>
    ) : info ? (
      <Days info={info} />
    ) : (
      <div className="max-w-md mx-auto">
        <Skeleton />
      </div>
    )
  return <Home session={session} info={info} err={err} />
}
