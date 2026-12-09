import { Suspense, lazy, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BarChart3, CalendarDays, Clock, FileText, GraduationCap, House, LayoutDashboard, Loader2, School, UserRound } from 'lucide-react'
import { restoreSession, logout, type Session } from './lib/api'
import { applySize, applyTheme, watchTheme } from './lib/theme'
import Login from './pages/Login'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Classes = lazy(() => import('./pages/Classes'))
const Students = lazy(() => import('./pages/Students'))
const Reports = lazy(() => import('./pages/Reports'))
const PdfReports = lazy(() => import('./pages/PdfReports'))
const Account = lazy(() => import('./pages/Account'))
const StudentPage = lazy(() => import('./pages/StudentPage'))

const ADMIN_TABS = [
  { id: 'dashboard', label: 'الرئيسية', Icon: LayoutDashboard },
  { id: 'classes', label: 'الفصول', Icon: School },
  { id: 'students', label: 'الطلاب', Icon: GraduationCap },
  { id: 'reports', label: 'التقارير', Icon: BarChart3 },
  { id: 'pdf', label: 'تقارير PDF', Icon: FileText },
  { id: 'account', label: 'حسابي', Icon: UserRound }
]
const STUDENT_TABS = [
  { id: 'home', label: 'الرئيسية', Icon: House },
  { id: 'days', label: 'كل الأيام', Icon: CalendarDays },
  { id: 'times', label: 'المواعيد', Icon: Clock },
  { id: 'account', label: 'حسابي', Icon: UserRound }
]

function Skel({ rows }: { rows: number }) {
  return (
    <div className="space-y-2 py-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skl h-[64px]" style={{ opacity: 1 - i * 0.15 }} />
      ))}
    </div>
  )
}

export default function App() {
  const [adminTab, setAdminTab] = useState('dashboard')
  const [studentTab, setStudentTab] = useState('home')
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [note, setNote] = useState('')

  useEffect(() => {
    applyTheme()
    applySize()
    watchTheme()
    restoreSession().then(setSession)
  }, [])

  const doLogout = async () => {
    await logout()
    setSession(null)
    setAdminTab('dashboard')
    setStudentTab('home')
  }
  const expired = () => {
    logout()
    setSession(null)
    setNote('انتهت الجلسة (أو اتسجل الخروج من جهاز تاني). سجل دخول تاني.')
  }

  const isAdmin = session?.user_type === 'admin'
  const tabs = isAdmin ? ADMIN_TABS : STUDENT_TABS
  const active = isAdmin ? adminTab : studentTab
  const go = (id: string) => (isAdmin ? setAdminTab(id) : setStudentTab(id))

  if (session === undefined) {
    return (
      <div className="min-h-viewport hero-navy relative overflow-hidden flex flex-col items-center justify-center gap-4">
        <div className="absolute inset-0 arabesque opacity-70 pointer-events-none" />
        <img
          src="/logo-512.webp"
          srcSet="/logo-256.webp 256w, /logo-512.webp 512w, /logo-full.webp 919w"
          sizes="112px"
          alt="شعار المدرسة"
          className="relative w-28 h-28 object-contain animate-float-slow drop-shadow-[0_10px_30px_rgba(0,0,0,.5)]"
        />
        <div className="relative flex items-center gap-2 text-blue-200/70">
          <Loader2 className="w-4 h-4 animate-spin" /> <span className="text-sm font-bold">بنفتح البوابة...</span>
        </div>
      </div>
    )
  }

  if (session === null) {
    return (
      <Login
        initialNote={note}
        onLoggedIn={(s) => {
          setNote('')
          setSession(s)
        }}
      />
    )
  }

  return (
    <div className="min-h-viewport flex flex-col">
      <header className="sticky top-0 z-40 shadow-lg" style={{ background: 'linear-gradient(135deg,#16305e 0%,#0f2247 100%)' }}>
        <div className="absolute inset-0 arabesque opacity-40 pointer-events-none" />
        <div className="relative w-full flex items-center gap-3 px-4 md:px-6 xl:px-10 py-2.5">
          <img
            src="/logo-512.webp"
            srcSet="/logo-256.webp 256w, /logo-512.webp 512w, /logo-full.webp 919w"
            sizes="48px"
            alt="شعار المدرسة"
            className="w-12 h-12 object-contain drop-shadow"
          />
          <div className="flex-1 min-w-0">
            <h1 className="text-white font-extrabold text-[15px] md:text-base leading-tight">بوابة الحضور والغياب</h1>
            <p className="text-[12px] font-semibold text-blue-200/80">مدرسة علي سليمان الثانوية بنين — إدارة جنوب التعليمية</p>
          </div>
          {session && (
            <span className="text-[12px] font-bold text-blue-200/80 bg-white/10 rounded-full px-2.5 py-1 hidden sm:block max-w-[220px] truncate">
              {session.user_type === 'admin' ? 'أدمن' : 'طالب'}: {session.name.split(' ').slice(0, 3).join(' ')}
            </span>
          )}
        </div>
        <nav className="relative hidden md:block border-t border-white/10" aria-label="التنقل الرئيسي">
          <div className="w-full flex">
            {tabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => go(id)}
                aria-current={active === id ? 'page' : undefined}
                className={`relative flex-1 py-3 text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 ${active === id ? 'text-gold' : 'text-blue-200/70 hover:text-white'}`}
              >
                <Icon className="w-4 h-4" /> {label}
                {active === id && <motion.span layoutId="tab-underline" className="absolute bottom-0 right-4 left-4 h-[3px] rounded-full bg-gold" />}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="flex-1 w-full px-3 md:px-6 xl:px-10 py-4 pb-36 md:pb-8">
        {session.user_type === 'student' && (
          <AnimatePresence mode="wait">
            <motion.div
              key={studentTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <Suspense fallback={<Skel rows={2} />}>
                <StudentPage session={session} view={studentTab} onLogout={doLogout} onExpired={expired} />
              </Suspense>
            </motion.div>
          </AnimatePresence>
        )}
        {isAdmin && (
          <AnimatePresence mode="wait">
            <motion.div
              key={adminTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <Suspense fallback={<Skel rows={3} />}>
                {adminTab === 'dashboard' && <Dashboard session={session} onExpired={expired} onNavigate={setAdminTab} />}
                {adminTab === 'classes' && <Classes onExpired={expired} />}
                {adminTab === 'students' && <Students onExpired={expired} />}
                {adminTab === 'reports' && <Reports onExpired={expired} />}
                {adminTab === 'pdf' && <PdfReports onExpired={expired} />}
                {adminTab === 'account' && <Account session={session} onLogout={doLogout} onExpired={expired} />}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      <footer
        className="relative px-4 pt-4 pb-[calc(env(safe-area-inset-bottom)+5.25rem)] md:pb-4 overflow-hidden"
        style={{ background: 'linear-gradient(160deg,#0f2247,#0a1834)' }}
      >
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(90deg, transparent, #d4af37 30%, #f3d97e 50%, #d4af37 70%, transparent)' }} />
        <div className="absolute inset-0 arabesque opacity-20 pointer-events-none" />
        <div className="relative w-full flex items-center justify-center gap-2.5 px-4">
          <img
            src="/logo-512.webp"
            srcSet="/logo-256.webp 256w, /logo-512.webp 512w, /logo-full.webp 919w"
            sizes="28px"
            alt=""
            className="w-7 h-7 object-contain drop-shadow"
          />
          <span className="text-blue-100/90 text-[13px] font-bold">مدرسة علي سليمان الثانوية بنين</span>
          <span className="text-blue-200/40 text-[12px] font-semibold hidden sm:inline">— إدارة جنوب التعليمية</span>
        </div>
      </footer>

      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/10 shadow-[0_-6px_24px_rgba(7,15,36,.4)]"
        style={{ background: 'rgba(15,34,71,.97)', backdropFilter: 'blur(12px)', paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="التنقل الرئيسي"
      >
        <div className={`flex px-1 pt-1.5 pb-1 ${isAdmin ? '' : 'max-w-md mx-auto'}`}>
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => go(id)}
              aria-current={active === id ? 'page' : undefined}
              className={`flex-1 py-1.5 flex flex-col items-center gap-1 transition-colors ${active === id ? 'text-gold' : 'text-blue-200/50'}`}
            >
              <span className="relative px-4 py-1">
                {active === id && <motion.span layoutId="mnav-pill" className="absolute inset-0 rounded-full bg-gold/15" />}
                <Icon className="w-[22px] h-[22px] relative z-10" strokeWidth={active === id ? 2.4 : 1.8} />
              </span>
              <span className="text-[12px] font-bold leading-none pb-0.5">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
