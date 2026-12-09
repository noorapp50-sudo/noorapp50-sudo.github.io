import { useEffect, useState } from 'react'
import { Loader2, LogOut, MonitorSmartphone, Moon, Smartphone, Sun } from 'lucide-react'
import { getSize, getTheme, setSize, setTheme, type Size, type Theme } from '../lib/theme'
import { listDevices, logoutOtherDevices, type DeviceRow } from '../lib/api'

export function ThemePicker() {
  const [theme, setLocal] = useState<Theme>(getTheme())
  return (
    <div className="grid grid-cols-3 gap-1.5 p-1.5 soft rounded-2xl">
      {([
        { id: 'light', label: 'فاتح', Icon: Sun },
        { id: 'dark', label: 'غامق', Icon: Moon },
        { id: 'auto', label: 'تلقائي', Icon: MonitorSmartphone }
      ] as const).map(({ id, label, Icon }) => (
        <button
          key={id}
          onClick={() => {
            setLocal(id)
            setTheme(id)
          }}
          className={`flex items-center justify-center gap-1.5 py-3 rounded-xl text-[13px] font-bold transition-colors ${theme === id ? 'bg-white dark:bg-[#121e38] t1 shadow-sm border hair' : 't3'}`}
        >
          <Icon className="w-4 h-4" /> {label}
        </button>
      ))}
    </div>
  )
}

export function SizePicker() {
  const [size, setLocal] = useState<Size>(getSize())
  return (
    <div className="grid grid-cols-5 gap-1 p-1.5 soft rounded-2xl">
      {([
        { id: 'xs', label: 'صغير جدًا' },
        { id: 's', label: 'صغير' },
        { id: 'm', label: 'عادي' },
        { id: 'l', label: 'كبير' },
        { id: 'xl', label: 'كبير جدًا' }
      ] as const).map(({ id, label }) => (
        <button
          key={id}
          onClick={() => {
            setLocal(id)
            setSize(id)
          }}
          className={`flex items-center justify-center gap-1 py-3 px-0.5 rounded-xl font-bold transition-colors leading-4 text-center ${size === id ? 'bg-white dark:bg-[#121e38] t1 shadow-sm border hair' : 't3'} ${id === 'xs' ? 'text-[11px]' : id === 'xl' ? 'text-[14px]' : 'text-[12px]'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export function DevicesCard() {
  const [rows, setRows] = useState<DeviceRow[] | null>(null)
  const [note, setNote] = useState('')
  const load = () =>
    listDevices()
      .then(setRows)
      .catch(() => setRows([]))
  useEffect(() => {
    load()
  }, [])
  const when = (iso: string) =>
    new Date(iso).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  const deviceName = (ua: string) =>
    !ua
      ? 'جهاز غير معروف'
      : /iPhone/.test(ua)
        ? 'آيفون'
        : /Android/.test(ua)
          ? 'أندرويد'
          : /Windows/.test(ua)
            ? 'ويندوز'
            : /Mac/.test(ua)
              ? 'ماك'
              : 'متصفح'
  return (
    <div className="card p-5">
      <h3 className="h-sec">
        <Smartphone className="w-4 h-4 text-gold-deep" /> الأجهزة المسجلة
        <span className="h-note">تقدر تدخل من أكتر من موبايل</span>
      </h3>
      {!rows && (
        <div className="flex items-center gap-2 t3 py-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span className="text-xs font-bold">بيحمل...</span>
        </div>
      )}
      <div className="space-y-2">
        {(rows || []).map((d) => (
          <div key={d.token} className="flex items-center gap-2.5 soft rounded-2xl px-4 py-3">
            <span className={`w-2 h-2 rounded-full shrink-0 ${d.current ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
            <span className="flex-1 text-[12px] font-bold t1">
              {deviceName(d.user_agent)}
              {d.current ? ' (الجهاز ده)' : ''}
            </span>
            <span className="text-[12px] font-semibold t3">آخر نشاط {when(d.last_seen_at)}</span>
          </div>
        ))}
      </div>
      {rows && rows.length > 1 && (
        <button
          onClick={async () => {
            await logoutOtherDevices().catch(() => {})
            setNote('اتسجل الخروج من كل الأجهزة التانية ✓')
            setTimeout(() => setNote(''), 2200)
            load()
          }}
          className="mt-3 flex items-center gap-1.5 font-bold text-xs bg-red-50 dark:bg-red-950/40 text-red-500 dark:text-red-400 rounded-xl px-3.5 py-2.5"
        >
          <LogOut className="w-3.5 h-3.5" /> تسجيل الخروج من باقي الأجهزة
        </button>
      )}
      {note && <p className="text-[12px] font-bold text-emerald-600 dark:text-emerald-400 mt-2">{note}</p>}
    </div>
  )
}
