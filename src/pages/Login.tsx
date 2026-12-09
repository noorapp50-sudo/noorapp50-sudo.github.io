import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff, GraduationCap, Hash, KeyRound, Loader2, Lock, LogIn, ShieldCheck, TriangleAlert } from 'lucide-react'
import { login, type Session } from '../lib/api'

export default function Login({
  onLoggedIn,
  initialNote
}: {
  onLoggedIn: (s: Session) => void
  initialNote?: string
}) {
  const [role, setRole] = useState<'student' | 'admin'>('student')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [note, setNote] = useState(initialNote || '')
  const [busy, setBusy] = useState(false)
  const [shake, setShake] = useState(0)

  return (
    <main className="min-h-viewport relative overflow-hidden hero-navy flex flex-col">
      <div className="absolute inset-0 hero-art hero-art-login pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, rgba(8,22,48,.42) 0%, rgba(8,22,48,.18) 45%, rgba(8,22,48,.5) 100%)' }}
      />
      <div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(212,175,55,.16), transparent 65%)' }}
      />
      <div
        className="absolute -bottom-40 -right-32 w-[28rem] h-[28rem] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(59,110,200,.18), transparent 65%)' }}
      />

      <div className="relative flex-1 flex flex-col items-center justify-center px-5 py-10 w-full max-w-sm mx-auto">
        <motion.div
          initial={{ scale: 0.5, opacity: 0, y: -20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 130, damping: 15 }}
          className="relative mb-6"
        >
          <div className="absolute -inset-10 rounded-full" style={{ background: 'radial-gradient(circle, rgba(212,175,55,.26), transparent 70%)' }} />
          <img
            src="/logo-512.webp"
            srcSet="/logo-256.webp 256w, /logo-512.webp 512w, /logo-full.webp 919w"
            sizes="176px"
            alt="شعار المدرسة"
            className="relative w-44 h-44 object-contain animate-float-slow drop-shadow-[0_12px_28px_rgba(0,0,0,.5)]"
          />
        </motion.div>

        <motion.h1
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.08 }}
          className="text-center text-white leading-[1.7] text-[30px]"
          style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}
        >
          مدرسة علي سليمان الثانوية بنين
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-24 h-[2px] rounded-full mt-3 mb-2"
          style={{ background: 'linear-gradient(90deg, transparent, #d4af37 30%, #f3d97e 50%, #d4af37 70%, transparent)' }}
        />

        <motion.p
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.24 }}
          className="text-[14px] font-bold text-blue-200/85 text-center"
        >
          بوابة <span className="gold-text">الحضور والغياب</span>
        </motion.p>

        <motion.div
          key={shake}
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className={`glass glass-login rounded-3xl p-5 md:p-6 w-full mt-7 shadow-[0_30px_60px_-20px_rgba(0,0,0,.55)] ${shake ? 'shake' : ''}`}
        >
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl mb-5" style={{ background: 'rgba(7,15,36,.45)' }}>
            {([
              ['student', 'طالب / ولي أمر', GraduationCap],
              ['admin', 'أدمن / مشرف', ShieldCheck]
            ] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setRole(id)
                  setNote('')
                }}
                className={`relative flex items-center justify-center gap-1.5 py-3 rounded-xl text-[13px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${role === id ? 'text-navy-deep' : 'text-blue-200/60 hover:text-blue-100'}`}
              >
                {role === id && (
                  <motion.span
                    layoutId="login-role"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: 'linear-gradient(135deg,#f3d97e,#d4af37)' }}
                  />
                )}
                <Icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!code.trim() || !password) {
                setNote('اكتب الكود وكلمة السر.')
                setShake((n) => n + 1)
                return
              }
              setBusy(true)
              setNote('')
              try {
                onLoggedIn(await login(code, password))
              } catch (err: any) {
                setNote(err.message)
                setShake((n) => n + 1)
                setBusy(false)
              }
            }}
            className="space-y-3.5"
            autoComplete="on"
          >
            <label className="block relative">
              <Hash className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-blue-200/50 pointer-events-none" />
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="الكود"
                inputMode="numeric"
                name="username"
                autoComplete="username"
                dir="ltr"
                className="w-full font-bold text-[16px] tracking-[.2em] text-left text-white placeholder:text-blue-200/40 placeholder:font-semibold placeholder:tracking-normal rounded-2xl py-3.5 pr-11 pl-4 outline-none border-2 transition-colors"
                style={{ background: 'rgba(7,15,36,.45)', borderColor: 'rgba(255,255,255,.12)' }}
                onFocus={(e) => (e.target.style.borderColor = '#d4af37')}
                onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,.12)')}
              />
            </label>

            <div className="relative">
              <Lock className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-blue-200/50 pointer-events-none" />
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="كلمة السر"
                type={show ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                dir="ltr"
                className="w-full font-bold text-[16px] tracking-[.2em] text-left text-white placeholder:text-blue-200/40 placeholder:font-semibold placeholder:tracking-normal rounded-2xl py-3.5 pr-11 pl-12 outline-none border-2 transition-colors"
                style={{ background: 'rgba(7,15,36,.45)', borderColor: 'rgba(255,255,255,.12)' }}
                onFocus={(e) => (e.target.style.borderColor = '#d4af37')}
                onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,.12)')}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
                tabIndex={-1}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-200/50 hover:text-gold transition-colors"
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button type="submit" disabled={busy} className="btn-gold w-full !py-4 !text-base !rounded-2xl">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              {busy ? 'بنراجع البيانات...' : 'دخول'}
            </button>
          </form>

          <AnimatePresence>
            {note && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4 text-[12px] font-bold text-amber-300 flex items-center gap-1.5"
              >
                <TriangleAlert className="w-3.5 h-3.5 shrink-0" /> {note}
              </motion.p>
            )}
          </AnimatePresence>

          <p className="text-[12px] font-semibold text-blue-200/50 mt-5 flex items-start gap-1.5 leading-6">
            <KeyRound className="w-3.5 h-3.5 shrink-0 mt-1" />
            الجلسة بتفضل شغالة ٤ أيام على الجهاز ده. بيانات الدخول بتتسلم من إدارة المدرسة — مفيش إنشاء حساب من الموقع.
          </p>
        </motion.div>
      </div>

      <div className="relative text-center pb-6">
        <div className="w-10 h-[2px] mx-auto mb-2 rounded-full" style={{ background: 'linear-gradient(90deg, transparent, #d4af37, transparent)' }} />
        <p className="text-[12px] font-semibold text-blue-200/40">إدارة جنوب التعليمية — محافظة بورسعيد</p>
      </div>
    </main>
  )
}
