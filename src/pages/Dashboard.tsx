import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarDays, DoorOpen, RefreshCw, ShieldQuestion, Sparkles, UserCheck, UserX, Users } from 'lucide-react'
import { ApiError, adminHome, type HomeData, type Session } from '../lib/api'
import { clearCache } from '../lib/api'
import { dayNames, isWeekend, months, toArabic, todayISO } from '../lib/date'

function useDark() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    const obs = new MutationObserver(() => setDark(document.documentElement.classList.contains('dark')))
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])
  return dark
}

function StatTile({
  label,
  value,
  color,
  darkColor,
  delay,
  Icon,
  className = ''
}: {
  label: string
  value: number
  color: string
  darkColor?: string
  delay: number
  Icon: any
  className?: string
}) {
  const dark = useDark()
  const c = dark && darkColor ? darkColor : color
  return (
    <motion.div
      initial={{ y: 18, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay, type: 'spring', stiffness: 160, damping: 16 }}
      className={`tile flex items-center justify-center gap-3 ${className}`}
    >
      <span className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style={{ background: c + (dark ? '22' : '14'), color: c }}>
        <Icon className="w-5 h-5" strokeWidth={2.4} />
      </span>
      <span>
        <span className="block text-[24px] leading-7 font-extrabold" style={{ color: c }}>
          {toArabic(value)}
        </span>
        <span className="block text-[12px] font-bold t3">{label}</span>
      </span>
    </motion.div>
  )
}

export default function Dashboard({
  onExpired,
  session,
  onNavigate
}: {
  onExpired: () => void
  session: Session
  onNavigate?: (id: string) => void
}) {
  const [data, setData] = useState<HomeData | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const today = todayISO()
  const now = new Date()
  const greet = now.getHours() < 12 ? 'صباح الخير' : 'مساء الخير'
  const dateLine = `${dayNames[now.getDay()]} ${toArabic(now.getDate())} ${months[now.getMonth()]} ${toArabic(now.getFullYear())}`

  const load = useCallback(
    async (fresh = false) => {
      setBusy(true)
      setErr('')
      try {
        if (fresh) clearCache('home')
        setData(await adminHome(today))
      } catch (e: any) {
        if (e instanceof ApiError) {
          onExpired()
          return
        }
        setErr('مشكلة في التحميل: ' + e.message)
      }
      setBusy(false)
    },
    [today, onExpired]
  )

  useEffect(() => {
    load()
  }, [load])

  const marked = data ? data.marked_today ?? 0 : 0

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ y: 14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative overflow-hidden rounded-3xl p-5 md:p-6 hero-navy shadow-[0_20px_45px_-20px_rgba(15,34,71,.6)]"
      >
        <div className="absolute inset-0 hero-art pointer-events-none" style={{ backgroundImage: 'url(/bg-hero-admin.webp)' }} />
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(212,175,55,.14), transparent 65%)' }} />
        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-blue-200/70 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-gold" /> {greet}، {session.name.split(' ')[0]}
            </p>
            <h2 className="text-[22px] leading-9 font-extrabold text-white mt-1">متابعة الحضور والغياب</h2>
            <p className="text-[12px] font-semibold text-blue-200/70 mt-1.5 flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-gold" /> {dateLine}
            </p>
          </div>
          {data && (
            <div className="shrink-0 text-center" aria-label="حضور النهاردة من كل الطلاب">
              <div className="relative w-[72px] h-[72px] mx-auto">
                <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
                  <circle cx="40" cy="40" r="33" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="8" />
                  <motion.circle
                    cx="40"
                    cy="40"
                    r="33"
                    fill="none"
                    stroke="url(#goldRing)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 33}
                    initial={{ strokeDashoffset: 2 * Math.PI * 33 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 33 * (1 - Math.min(1, data.present / (data.total_students || 1))) }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                  />
                  <defs>
                    <linearGradient id="goldRing" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#f3d97e" />
                      <stop offset="100%" stopColor="#d4af37" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div className="text-white font-extrabold text-[16px] leading-5 num">
                    {toArabic(data.present)}
                    <span className="text-[10px] text-blue-200/70">/{toArabic(data.total_students)}</span>
                  </div>
                  <div className="text-blue-200/70 font-semibold text-[10px]">حاضر النهاردة</div>
                </div>
              </div>
              <div className="text-blue-200/60 font-semibold text-[10px] leading-4 num mt-1.5">
                {marked > 0 ? `اتسجل ${toArabic(marked)} من ${toArabic(data.total_students)}` : 'لسه مفيش تسجيل'}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {err && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-300 text-sm font-bold rounded-2xl p-4">
          {err}
        </div>
      )}

      {!data && !err && (
        <div className="space-y-3" aria-busy="true">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className={`skl h-[68px] ${i === 0 ? 'col-span-2 lg:col-span-1' : ''}`} />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="skl h-[52px]" />
            <div className="skl h-[52px]" />
          </div>
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
            <StatTile label="إجمالي الطلاب" value={data.total_students} color="#14305c" darkColor="#8ab0e8" delay={0} Icon={Users} className="col-span-2 lg:col-span-1" />
            <StatTile label="حاضر اليوم" value={data.present} color="#1e9e5a" darkColor="#34d399" delay={0.05} Icon={UserCheck} />
            <StatTile label="غائب اليوم" value={data.absent} color="#d64040" darkColor="#f87171" delay={0.1} Icon={UserX} />
            <StatTile label="بإذن" value={data.excused} color="#e08a00" darkColor="#fbbf24" delay={0.15} Icon={DoorOpen} />
            <StatTile label="تزويغ" value={data.skipping} color="#7c3aed" darkColor="#a78bfa" delay={0.2} Icon={ShieldQuestion} />
          </div>

          {onNavigate && (
            <div className="grid grid-cols-1 gap-2.5 lg:justify-items-center">
              <motion.button
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                onClick={() => onNavigate('reports')}
                className="btn-navy !rounded-2xl !py-4 !text-[14px] lg:!w-auto lg:min-w-[380px] lg:!px-14"
              >
                <BarChartGlyph /> تقارير الحضور
              </motion.button>
            </div>
          )}

          {data.week && data.week.some((d) => d.marked > 0) && (
            <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.32 }} className="card p-4 md:p-5">
              <h3 className="h-sec">
                الحضور آخر ٧ أيام <span className="h-note">أيام الدراسة بس</span>
              </h3>
              <div className="space-y-2">
                {data.week
                  .filter((d) => !isWeekend(d.day))
                  .map((d, i) => {
                    const total = data.total_students || 1
                    const isToday = d.day === today
                    const name = dayNames[new Date(d.day + 'T12:00:00').getDay()]
                    return (
                      <motion.div
                        key={d.day}
                        initial={{ x: 10, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.35 + i * 0.05 }}
                        className={`soft rounded-2xl px-3 py-2.5 flex items-center gap-3 ${isToday ? 'ring-2 ring-gold' : ''}`}
                      >
                        <span className={`w-[52px] shrink-0 text-[12px] font-bold ${isToday ? 'text-gold-deep' : 't2'}`}>
                          {isToday ? 'النهارده' : name}
                        </span>
                        <span className="flex-1 h-2.5 rounded-full bg-slate-200/60 dark:bg-[#1c2b50] overflow-hidden relative">
                          <motion.span
                            className="absolute inset-y-0 right-0 rounded-full bg-sky-300/70 dark:bg-sky-700/50"
                            initial={{ width: 0 }}
                            animate={{ width: (d.marked / total) * 100 + '%' }}
                            transition={{ delay: 0.5 + i * 0.05, duration: 0.5 }}
                          />
                          <motion.span
                            className="absolute inset-y-0 right-0 rounded-full bg-emerald-500"
                            initial={{ width: 0 }}
                            animate={{ width: Math.max(d.present ? 2 : 0, (d.present / total) * 100) + '%' }}
                            transition={{ delay: 0.6 + i * 0.05, duration: 0.5 }}
                          />
                        </span>
                        {d.marked ? (
                          <span className="num shrink-0 text-[13px] font-extrabold t1">
                            {toArabic(d.present)}
                            <span className="text-[11px] font-bold t3">/{toArabic(total)}</span>
                          </span>
                        ) : (
                          <span className="shrink-0 text-[12px] font-bold t3">مفيش تسجيل</span>
                        )}
                      </motion.div>
                    )
                  })}
                <p className="text-[11px] font-semibold t3 pt-1">
                  الأرقام من كل طلاب المدرسة · الخط الفاتح = اللي اتسجل فعلًا، الغامق = الحاضرين
                </p>
              </div>
            </motion.div>
          )}

          <button onClick={() => load(true)} className="flex items-center gap-1.5 text-[12px] font-bold t3">
            <span className="relative flex w-2 h-2">
              <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
            </span>
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
            الأرقام مباشرة من قاعدة البيانات — اضغط للتحديث
          </button>
        </>
      )}
    </div>
  )
}

function BarChartGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-[18px] h-[18px]">
      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
      <path d="M13 17V9" />
      <path d="M18 17V5" />
      <path d="M8 17v-3" />
    </svg>
  )
}
