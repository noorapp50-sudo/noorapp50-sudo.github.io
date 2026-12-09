import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, Loader2, School, User, Users } from 'lucide-react'
import { ApiError, adminClasses, adminReportRange, type ClassRow, type ReportRange } from '../lib/api'
import { classLabel, dayNames, months, periods, toArabic, todayISO, type Mark } from '../lib/date'
import ClassPicker from '../components/ClassPicker'
import DateSel from '../components/DateSel'

const ROOT = '/'
const loaded = new Map<string, Promise<void>>()

function loadScript(src: string): Promise<void> {
  let p = loaded.get(src)
  if (!p) {
    p = new Promise<void>((resolve, reject) => {
      const el = document.createElement('script')
      el.src = src
      el.onload = () => resolve()
      el.onerror = () => reject(new Error('تعذر تحميل مكون التصدير'))
      document.head.appendChild(el)
    })
    loaded.set(src, p)
  }
  return p
}

async function libs(): Promise<{ jsPDF: any; domtoimage: any }> {
  await Promise.all([loadScript(ROOT + 'vendor/dom-to-image-more.min.js'), loadScript(ROOT + 'vendor/jspdf.umd.min.js')])
  const w = window as any
  if (!w.jspdf?.jsPDF || !w.domtoimage) throw new Error('تعذر تجهيز مكون التصدير')
  return { jsPDF: w.jspdf.jsPDF, domtoimage: w.domtoimage }
}

const W = 794
const H = 1123
const esc = (s: string) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
const classTitle = (c: any) =>
  c.grade >= 1 && c.grade <= 3 && c.section >= 1 && c.section <= 20 ? `${c.name} (${classLabel(c.grade, c.section)})` : c.name
const longDate = (d: string) => {
  const dt = new Date(d + 'T12:00:00')
  return `${dayNames[dt.getDay()]} ${toArabic(dt.getDate())} ${months[dt.getMonth()]} ${toArabic(dt.getFullYear())}`
}
const shortDate = (d: string) => {
  const dt = new Date(d + 'T12:00:00')
  return `${dayNames[dt.getDay()]} ${toArabic(dt.getDate())}/${toArabic(dt.getMonth() + 1)}`
}

const NAVY = '#0e2144'
const GOLD = '#d4af37'
const INK = '#16243f'
const MUTE = '#7c8aa5'
const LINE = '#e5eaf3'

const CHIP: Record<string, { fg: string; bg: string; t: string }> = {
  p: { fg: '#0d7a44', bg: '#e2f6ec', t: 'ح' },
  a: { fg: '#c2283b', bg: '#fde7ea', t: 'غ' },
  e: { fg: '#b07809', bg: '#fdf2d7', t: 'إ' },
  s: { fg: '#7c3aed', bg: '#f0e8fd', t: 'ت' },
  x: { fg: MUTE, bg: '#eef2f8', t: '—' }
}
const markChip = (m: string) => {
  const c = CHIP[m] || CHIP.x
  return `<span style="display:inline-block;min-width:22px;padding:2px 5px;border-radius:7px;background:${c.bg};color:${c.fg};font-weight:800;font-size:11px;text-align:center">${c.t}</span>`
}
const pctChip = (v: number | null) =>
  v === null
    ? `<span style="color:#b7c1d4">—</span>`
    : `<span dir="ltr" style="display:inline-block;min-width:46px;padding:2px 6px;border-radius:999px;background:${v >= 85 ? '#e2f6ec' : v >= 70 ? '#fdf2d7' : '#fde7ea'};color:${v >= 85 ? '#0d7a44' : v >= 70 ? '#b07809' : '#c2283b'};font-weight:800;font-size:11px">${toArabic(v)}٪</span>`

const BASE = `
  font-family:'Cairo','Alexandria',sans-serif; direction:rtl; color:${INK};
  background:#fff; width:${W}px; box-sizing:border-box;
  line-height:1.8; word-spacing:normal; letter-spacing:normal;
`

function headerHTML(r: ReportRange, title: string, sub: string) {
  const cls = r.class ? esc(classTitle(r.class)) : ''
  return `
  <div style="background:linear-gradient(135deg,#1d3c74 0%,#0e2144 55%,#081630 100%);color:#fff;padding:24px 40px 18px;display:flex;align-items:center;gap:16px;border-bottom:4px solid ${GOLD}">
    <div style="width:76px;height:76px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 0 0 3px ${GOLD}, 0 6px 16px rgba(0,0,0,.35)">
      <img src="${ROOT}logo-256.webp" style="width:64px;height:64px;object-fit:contain" crossorigin="anonymous" />
    </div>
    <div style="flex:1;min-width:0">
      <div style="font-family:'Aref Ruqaa';font-weight:700;font-size:25px;line-height:1.7;color:#ffffff">مدرسة علي سليمان الثانوية بنين</div>
      <div style="font-size:11px;color:#c3cfec;font-weight:600;margin-top:2px">إدارة جنوب التعليمية — محافظة بورسعيد &nbsp;•&nbsp; بوابة الحضور والغياب</div>
    </div>
    <div style="text-align:left;flex-shrink:0;white-space:nowrap">
      <div style="font-family:'Alexandria';font-weight:800;font-size:16.5px;color:${GOLD}">${esc(title)}</div>
      <div style="font-size:11px;color:#c3cfec;font-weight:600;margin-top:3px">${esc(sub)}</div>
      ${cls ? `<div style="display:inline-block;font-size:10.5px;color:#0e2144;font-weight:800;margin-top:5px;background:${GOLD};border-radius:999px;padding:2px 10px">${cls}</div>` : ''}
    </div>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:${MUTE};font-weight:700;padding:10px 40px 0">
    <span style="white-space:nowrap"><span style="color:${GOLD}">●</span> المدة: ${longDate(r.from)} — ${longDate(r.to)}</span>
    <span style="white-space:nowrap"><span style="color:${GOLD}">●</span> تاريخ الإصدار: ${longDate(new Date().toISOString().slice(0, 10))}</span>
  </div>`
}

const TH = `background:${NAVY};color:#fff;font-weight:800;font-size:11.5px;padding:9px 6px;text-align:center;line-height:1.9`
const TD = `padding:7px 6px;font-size:11.5px;font-weight:700;text-align:center;border-bottom:1px solid ${LINE};line-height:1.9`
const tableBox = (inner: string) => `<div style="border:1px solid ${LINE};border-radius:14px;overflow:hidden;margin:14px 40px 0">${inner}</div>`

function pageHTML(body: string) {
  return `<div style="${BASE}height:${H}px;display:flex;flex-direction:column">${body}
    <div style="margin:auto 40px 0;padding-top:10px">
      <div style="font-size:9px;color:${MUTE};font-weight:600;text-align:center;line-height:1.9">
        ح = حاضر &nbsp;•&nbsp; غ = غائب &nbsp;•&nbsp; إ = إذن &nbsp;•&nbsp; ت = تزويغ &nbsp;•&nbsp; نسبة المواظبة = حصص الحضور من إجمالي الحصص المسجلة (يوم الغياب = ${toArabic(7)} حصص) &nbsp;•&nbsp; — = لا توجد حصص مسجلة في المدة
      </div>
      <div style="border-top:2px solid ${GOLD};margin-top:8px;padding:8px 2px 14px;display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:9.5px;color:${MUTE};font-weight:700">بوابة الحضور والغياب — مدرسة علي سليمان الثانوية بنين</span>
        <span style="font-size:10px;color:${NAVY};font-weight:800">صفحة {{PAGE}} من {{PAGES}}</span>
      </div>
    </div>
  </div>`
}

const studentPct = (s: any) => {
  const total = s.absent_days * 7 + s.excused + s.skipping + s.present
  return total ? Math.round((100 * s.present) / total) : null
}

function classTable(students: any[], offset: number) {
  return tableBox(`<table style="width:100%;border-collapse:collapse;table-layout:fixed">
    <thead><tr>
      <th style="${TH};width:34px">م</th><th style="${TH};text-align:right">اسم الطالب</th>
      <th style="${TH};width:64px">الكود</th><th style="${TH};width:56px">حضور<br/><span style="font-weight:600;font-size:9px">(أيام)</span></th>
      <th style="${TH};width:56px">غياب<br/><span style="font-weight:600;font-size:9px">(أيام)</span></th>
      <th style="${TH};width:52px">أذونات</th><th style="${TH};width:52px">تزويغ</th>
      <th style="${TH};width:64px">المواظبة</th>
    </tr></thead><tbody>${students
      .map(
        (s, i) => `<tr style="background:${i % 2 ? '#f8fafd' : '#fff'}">
      <td style="${TD};width:34px;color:${MUTE}">${toArabic(offset + i + 1)}</td>
      <td style="${TD};text-align:right;font-weight:800">${esc(s.name)}</td>
      <td style="${TD};color:${MUTE}">${esc(s.code)}</td>
      <td style="${TD};color:#0d7a44">${toArabic(s.present_days)}</td>
      <td style="${TD};color:#c2283b">${toArabic(s.absent_days)}</td>
      <td style="${TD};color:#b07809">${toArabic(s.excused)}</td>
      <td style="${TD};color:#7c3aed">${toArabic(s.skipping)}</td>
      <td style="${TD}">${pctChip(studentPct(s))}</td>
    </tr>`
      )
      .join('')}</tbody></table>`)
}

async function renderPdf(pages: string[], filename: string, onPage?: (n: number, total: number) => void) {
  const { jsPDF, domtoimage } = await libs()
  await document.fonts.ready
  const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4', compress: true })
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;left:-10000px;top:0;pointer-events:none'
  document.body.appendChild(host)
  try {
    for (let i = 0; i < pages.length; i++) {
      host.innerHTML = pages[i].replaceAll('{{PAGE}}', toArabic(i + 1)).replaceAll('{{PAGES}}', toArabic(pages.length))
      const node = host.firstElementChild as HTMLElement
      await document.fonts.ready
      const png = await domtoimage.toPng(node, { pixelRatio: 2, bgcolor: '#ffffff', width: W })
      if (i > 0) pdf.addPage()
      pdf.addImage(png, 'PNG', 0, 0, 595.28, 841.89, undefined, 'FAST')
      onPage?.(i + 1, pages.length)
      await new Promise((r) => setTimeout(r, 30))
    }
  } finally {
    host.remove()
  }
  pdf.save(filename)
}

function classPages(r: ReportRange) {
  const pages: string[] = []
  let i = 0
  while (i < r.students.length) {
    const size = pages.length === 0 ? 17 : 22
    pages.push(undefined as any)
    const chunk = r.students.slice(i, i + size)
    pages[pages.length - 1] =
      pageHTML(
        headerHTML(r, 'تقرير الحضور والغياب', pages.length === 1 ? `عدد الطلاب: ${toArabic(r.students.length)}` : 'تابع') +
          classTable(chunk, pages.length === 1 ? 0 : 17 + (pages.length - 2) * 22)
      )
    i += size
  }
  if (!pages.length) pages.push(pageHTML(headerHTML(r, 'تقرير الحضور والغياب', `عدد الطلاب: ${toArabic(0)}`)))
  return pages
}

async function classReport(r: ReportRange, onPage?: (n: number, total: number) => void) {
  const name = r.class && r.class.grade >= 1 && r.class.grade <= 3 ? classLabel(r.class.grade, r.class.section).replace(/[\u200e\u200f]/g, '') : 'class'
  await renderPdf(classPages(r), `تقرير-حضور-${name}-${r.from}_${r.to}.pdf`, onPage)
}

function schoolSummary(all: ReportRange[]) {
  const sum = (students: any[]) =>
    students.reduce(
      (a, s) => ({ p: a.p + s.present, a: a.a + s.absent_days * 7, e: a.e + s.excused, s: a.s + s.skipping }),
      { p: 0, a: 0, e: 0, s: 0 }
    )
  const pct = (t: any) => {
    const total = t.p + t.a + t.e + t.s
    return total ? Math.round((100 * t.p) / total) : null
  }
  const rows = all
    .map((r, i) => {
      const t = sum(r.students)
      return `<tr style="background:${i % 2 ? '#f8fafd' : '#fff'}">
      <td style="${TD};width:34px;color:${MUTE}">${toArabic(i + 1)}</td>
      <td style="${TD};text-align:right;font-weight:800">${r.class ? esc(classTitle(r.class)) : '—'}</td>
      <td style="${TD};color:${MUTE}">${toArabic(r.students.length)}</td>
      <td style="${TD};color:#0d7a44">${toArabic(t.p)}</td>
      <td style="${TD};color:#c2283b">${toArabic(t.a)}</td>
      <td style="${TD};color:#b07809">${toArabic(t.e)}</td>
      <td style="${TD};color:#7c3aed">${toArabic(t.s)}</td>
      <td style="${TD}">${pctChip(pct(t))}</td>
    </tr>`
    })
    .join('')
  const grand = sum(all.flatMap((r) => r.students))
  const totalRow = `<tr style="background:#faf3dd">
    <td style="${TD};width:34px;border-top:2px solid ${GOLD}"></td>
    <td style="${TD};text-align:right;font-weight:800;color:${NAVY};border-top:2px solid ${GOLD}">المدرسة كلها</td>
    <td style="${TD};font-weight:800;color:${NAVY};border-top:2px solid ${GOLD}">${toArabic(all.reduce((n, r) => n + r.students.length, 0))}</td>
    <td style="${TD};font-weight:800;color:#0d7a44;border-top:2px solid ${GOLD}">${toArabic(grand.p)}</td>
    <td style="${TD};font-weight:800;color:#c2283b;border-top:2px solid ${GOLD}">${toArabic(grand.a)}</td>
    <td style="${TD};font-weight:800;color:#b07809;border-top:2px solid ${GOLD}">${toArabic(grand.e)}</td>
    <td style="${TD};font-weight:800;color:#7c3aed;border-top:2px solid ${GOLD}">${toArabic(grand.s)}</td>
    <td style="${TD};border-top:2px solid ${GOLD}">${pctChip(pct(grand))}</td>
  </tr>`
  return (
    `<div style="font-family:'Alexandria';font-weight:800;font-size:13.5px;color:${NAVY};margin:16px 40px 0;display:flex;align-items:center;gap:8px"><span style="display:inline-block;width:5px;height:18px;border-radius:4px;background:linear-gradient(180deg,#f3d97e,#a8842a)"></span>ملخص الفصول</div>` +
    tableBox(`<table style="width:100%;border-collapse:collapse;table-layout:fixed">
    <thead><tr>
      <th style="${TH};width:34px">م</th><th style="${TH};text-align:right">الفصل</th>
      <th style="${TH};width:56px">الطلاب</th><th style="${TH};width:64px">حضور<br/><span style="font-weight:600;font-size:9px">(حصص)</span></th>
      <th style="${TH};width:64px">غياب<br/><span style="font-weight:600;font-size:9px">(حصص)</span></th>
      <th style="${TH};width:56px">أذونات</th><th style="${TH};width:56px">تزويغ</th>
      <th style="${TH};width:64px">المواظبة</th>
    </tr></thead><tbody>${rows}${totalRow}</tbody></table>`)
  )
}

async function schoolReport(all: ReportRange[], onPage?: (n: number, total: number) => void) {
  const { from, to } = all[0]
  const fake: ReportRange = { ok: true, from, to, class: null, students: [] } as any
  const students = all.reduce((n, r) => n + r.students.length, 0)
  const first = pageHTML(headerHTML(fake, 'تقرير الحضور والغياب', `المدرسة كلها — ${toArabic(all.length)} فصول، ${toArabic(students)} طالب`) + schoolSummary(all))
  const rest = all.flatMap((r) => classPages(r))
  await renderPdf([first, ...rest], `تقرير-حضور-المدرسة-${from}_${to}.pdf`, onPage)
}

async function studentReport(r: ReportRange, s: any) {
  const pct = studentPct(s)
  const days = Object.keys(s.days || {}).sort()
  const cols = new Set<number>()
  days.forEach((d) => Object.keys((s.days as any)[d]).forEach((p) => cols.add(+p)))
  const colList = [...cols].sort((a, b) => a - b)
  const periodCols = colList.length ? colList : Array.from({ length: 7 }, (_, i) => i + 1)
  const rows = days
    .map((d, i) => {
      const row = (s.days as any)[d]
      return `<tr style="background:${i % 2 ? '#f8fafd' : '#fff'}">
      <td style="${TD};text-align:right;font-weight:700">${shortDate(d)}</td>
      ${periodCols.map((p) => `<td style="${TD}">${row[p] ? markChip(row[p]) : '<span style="color:#c6cedd">—</span>'}</td>`).join('')}
    </tr>`
    })
    .join('')
  const stat = (label: string, value: string, color: string, bg: string) =>
    `<div style="flex:1;background:${bg};border:1px solid ${LINE};border-radius:14px;padding:10px 4px;text-align:center">
       <div style="font-size:18px;font-weight:800;color:${color};line-height:1.6">${value}</div>
       <div style="font-size:10px;color:${MUTE};font-weight:700;margin-top:1px">${label}</div>
     </div>`
  const body =
    headerHTML(r, 'كشف حضور طالب', '') +
    `
    <div style="margin:16px 40px 0;background:linear-gradient(135deg,#1d3c74,#0e2144 70%);color:#fff;border-radius:16px;padding:16px 20px;display:flex;align-items:center;gap:12px;box-shadow:0 10px 24px -14px rgba(14,33,68,.5)">
      <div style="flex:1">
        <div style="font-family:'Alexandria';font-weight:800;font-size:17px">${esc(s.name)}</div>
        <div style="font-size:10.5px;opacity:.78;font-weight:600;margin-top:3px">الكود: ${esc(s.code)}${s.row_no ? ` &nbsp;•&nbsp; رقم الجلوس: ${toArabic(s.row_no)}` : ''}</div>
      </div>
      <div style="text-align:center;background:rgba(255,255,255,.08);border:1.5px solid ${GOLD};border-radius:14px;padding:8px 16px">
        <div dir="ltr" style="font-size:20px;font-weight:800;color:${GOLD};line-height:1.5">${pct === null ? '—' : toArabic(pct) + '٪'}</div>
        <div style="font-size:9px;opacity:.8;font-weight:700">المواظبة</div>
      </div>
    </div>
    <div style="display:flex;gap:8px;margin:12px 40px 0">
      ${stat('أيام حضور', toArabic(s.present_days), '#0d7a44', '#f2faf5')}
      ${stat('أيام غياب', toArabic(s.absent_days), '#c2283b', '#fdf4f5')}
      ${stat('أذونات', toArabic(s.excused), '#b07809', '#fdf9ec')}
      ${stat('تزويغ', toArabic(s.skipping), '#7c3aed', '#f7f3fe')}
    </div>
    ${
      days.length
        ? tableBox(`<table style="width:100%;border-collapse:collapse;table-layout:fixed">
      <thead><tr><th style="${TH};text-align:right">اليوم</th>${periodCols.map((p) => `<th style="${TH};width:${Math.floor(420 / periodCols.length)}px">${periods[p - 1] || toArabic(p)}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody></table>`)
        : `<div style="text-align:center;color:${MUTE};font-weight:700;padding:40px 0">لا توجد تسجيلات في هذه المدة</div>`
    }`
  await renderPdf([pageHTML(body)], `كشف-حضور-${s.code}-${r.from}_${r.to}.pdf`)
}

export default function PdfReports({ onExpired }: { onExpired: () => void }) {
  const [classes, setClasses] = useState<ClassRow[]>([])
  const [scope, setScope] = useState<'school' | 'class' | 'student'>('class')
  const [classId, setClassId] = useState('')
  const [from, setFrom] = useState(todayISO(new Date(Date.now() - 2592000000)))
  const [to, setTo] = useState(todayISO())
  const [data, setData] = useState<ReportRange | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')
  const [progress, setProgress] = useState('')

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
    if (!classId || scope === 'school') return
    const id = ++seq.current
    setData(null)
    setErr('')
    setBusy('load')
    adminReportRange(classId, from, to)
      .then((r) => {
        if (id === seq.current) {
          setData(Array.isArray(r) ? r[0] : r)
          setBusy('')
        }
      })
      .catch((e) => {
        if (id === seq.current) {
          setBusy('')
          fail(e)
        }
      })
  }, [classId, from, to, scope, fail])

  const onPage = (n: number, total: number) => setProgress(`تجهيز صفحة ${toArabic(n)} من ${toArabic(total)}…`)

  const doClass = async () => {
    if (!data || busy) return
    setBusy('class')
    setProgress('')
    try {
      await classReport(data, onPage)
    } catch (e) {
      fail(e)
    } finally {
      setBusy('')
      setProgress('')
    }
  }

  const doStudent = async (id: string) => {
    if (!data || busy) return
    const s = data.students.find((x) => x.id === id)
    if (!s) return
    setBusy(id)
    setProgress('')
    try {
      await studentReport(data, s)
    } catch (e) {
      fail(e)
    } finally {
      setBusy('')
      setProgress('')
    }
  }

  const doSchool = async () => {
    if (!classes.length || busy) return
    setBusy('school')
    setErr('')
    setProgress('')
    try {
      const all: ReportRange[] = []
      for (let i = 0; i < classes.length; i++) {
        setProgress(`تحميل بيانات الفصول… ${toArabic(i + 1)} من ${toArabic(classes.length)}`)
        const r = await adminReportRange(classes[i].id, from, to)
        all.push(Array.isArray(r) ? r[0] : r)
      }
      await schoolReport(all, onPage)
    } catch (e) {
      fail(e)
    } finally {
      setBusy('')
      setProgress('')
    }
  }

  const current = classes.find((c) => c.id === classId)
  const scopeBtn = (id: typeof scope, label: string, Icon: any) => (
    <button
      onClick={() => setScope(id)}
      className={`flex-1 !rounded-2xl !py-3 !text-[12.5px] font-extrabold flex items-center justify-center gap-1.5 transition-all ${scope === id ? 'btn-gold' : 'soft t2'}`}
      aria-pressed={scope === id}
    >
      <Icon className="w-4 h-4" /> {label}
    </button>
  )

  return (
    <div className="space-y-4 w-full">
      <div className="page-head">
        <div className="ph-title">تقارير PDF</div>
        <div className="ph-sub">كشوف حضور جاهزة للطباعة (A4) — بتتجهز على جهازك ومفيش نسخة بتتخزن على الإنترنت</div>
      </div>

      <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card p-4 md:p-5">
        <div className="grid grid-cols-3 gap-2 mb-4" role="radiogroup" aria-label="نطاق التقرير">
          {scopeBtn('school', 'المدرسة كلها', School)}
          {scopeBtn('class', 'فصل واحد', Users)}
          {scopeBtn('student', 'طالب واحد', User)}
        </div>

        <div className="soft rounded-2xl p-3 mb-4">
          <div className="text-[12px] font-extrabold t1 mb-2">المدة</div>
          <div className="flex flex-wrap gap-2 items-center">
            <label className="text-[11px] font-bold t3 flex items-center gap-1">
              من <DateSel value={from} onChange={setFrom} />
            </label>
            <label className="text-[11px] font-bold t3 flex items-center gap-1">
              إلى <DateSel value={to} onChange={setTo} />
            </label>
            <span className="text-[10px] font-bold t3">(حد أقصى ٩٢ يوم)</span>
          </div>
        </div>

        {err && (
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-300 text-[13px] font-bold rounded-2xl p-3 mb-3">
            {err}
          </div>
        )}

        {scope === 'school' && (
          <>
            <button onClick={doSchool} disabled={!classes.length || busy !== ''} className="btn-gold w-full lg:max-w-2xl lg:mx-auto !py-3.5 !text-[14px]">
              {busy === 'school' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-5 h-5" />}
              {busy === 'school' ? 'جاري تجهيز الملف…' : `تقرير المدرسة كلها — ${toArabic(classes.length)} فصول`}
            </button>
            {busy === 'school' && progress && (
              <div className="text-center text-[12px] font-bold t3 mt-2" aria-live="polite">
                {progress}
              </div>
            )}
            <p className="text-[11px] font-bold t3 mt-3 text-center">ملف واحد فيه ملخص المدرسة + قسم لكل فصل. بياخد وقت أطول شوية لأنه بيتجهز صفحة صفحة على جهازك.</p>
          </>
        )}

        {scope === 'class' && (
          <>
            <div className="mb-4">
              <ClassPicker classes={classes} value={classId} onChange={setClassId} counts={Object.fromEntries(classes.map((c) => [c.id, c.student_count]))} />
            </div>
            <button onClick={doClass} disabled={!data || busy !== ''} className="btn-gold w-full lg:max-w-2xl lg:mx-auto !py-3.5 !text-[14px]">
              {busy === 'class' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-5 h-5" />}
              {busy === 'class' ? 'جاري تجهيز الملف…' : `تقرير الفصل كاملًا${current ? ` — ${current.name}` : ''}`}
            </button>
            {busy === 'class' && progress && (
              <div className="text-center text-[12px] font-bold t3 mt-2" aria-live="polite">
                {progress}
              </div>
            )}
          </>
        )}

        {scope === 'student' && (
          <>
            <div className="mb-4">
              <ClassPicker classes={classes} value={classId} onChange={setClassId} counts={Object.fromEntries(classes.map((c) => [c.id, c.student_count]))} />
            </div>
            {busy === 'load' && (
              <div className="space-y-2 py-1" aria-busy="true">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="skl h-[48px]" style={{ opacity: 1 - i * 0.16 }} />
                ))}
              </div>
            )}
            {data && (
              <>
                <div className="h-sec">
                  <Users className="w-4 h-4 text-navy dark:text-gold" /> كشف طالب لوحده <span className="h-note">{toArabic(data.students.length)} طالب</span>
                </div>
                <div className="space-y-2">
                  {data.students.map((s, i) => (
                    <div key={s.id} className="card !rounded-2xl p-3 flex items-center gap-2.5">
                      <span className="text-[11px] t3 font-bold w-5">{toArabic(i + 1)}</span>
                      <span className="font-extrabold text-[13px] t1 flex-1 truncate">{s.name}</span>
                      <button onClick={() => doStudent(s.id)} disabled={busy !== ''} className="btn-navy !py-2 !px-3 !text-[11px] !rounded-xl">
                        {busy === s.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
                        {busy === s.id ? 'لحظة…' : 'كشف PDF'}
                      </button>
                    </div>
                  ))}
                  {data.students.length === 0 && <p className="text-center text-sm font-bold t3 py-8">مفيش طلاب في الفصل ده لسه.</p>}
                </div>
              </>
            )}
          </>
        )}
      </motion.div>
    </div>
  )
}
