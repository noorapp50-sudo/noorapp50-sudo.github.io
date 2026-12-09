import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy, Download, TriangleAlert } from 'lucide-react'

export type CredRow = { name: string; code: string; password: string }

export default function RevealCard({
  title,
  rows,
  onClose
}: {
  title: string
  rows: CredRow[]
  onClose: () => void
}) {
  const [copied, setCopied] = useState<number | null>(null)
  const copy = (row: CredRow, i: number) => {
    navigator.clipboard?.writeText(`الكود: ${row.code}\nكلمة السر: ${row.password}`)
    setCopied(i)
    setTimeout(() => setCopied(null), 1500)
  }
  return (
    <motion.div
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-800 rounded-2xl p-4 space-y-3"
    >
      <h4 className="font-extrabold text-amber-900 dark:text-amber-200 text-sm flex items-center gap-2">
        <TriangleAlert className="w-4 h-4" /> {title}
      </h4>
      <p className="text-[12px] font-bold text-amber-800 dark:text-amber-300 leading-6">
        دي المرة الوحيدة اللي هتظهر فيها كلمة السر. انسخها أو نزّلها وسلّمها لصاحبها — لو اتقفلت الشاشة دي مش هتقدر تشوفها تاني (هتعمل إعادة تعيين بس).
      </p>
      <div className="bg-white dark:bg-[#121e38] rounded-xl border border-amber-200 dark:border-amber-800 divide-y divide-slate-100 dark:divide-[#1c2b50] max-h-72 overflow-y-auto">
        {rows.map((row, i) => (
          <div key={i} className="flex items-center gap-2 px-3 py-2">
            <span className="flex-1 font-bold text-[13px] t1">{row.name}</span>
            <span className="font-extrabold text-[13px] t1 tracking-widest" dir="ltr">
              {row.code}
            </span>
            <span className="font-extrabold text-[13px] text-emerald-700 dark:text-emerald-400 tracking-widest" dir="ltr">
              {row.password}
            </span>
            <button onClick={() => copy(row, i)} className="t3 hover:text-navy p-1" aria-label="نسخ">
              {copied === i ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        {rows.length > 1 && (
          <button
            onClick={() => {
              let csv = `\ufeffالاسم,الكود,كلمة السر\n`
              rows.forEach((r) => {
                csv += `"${r.name}",${r.code},${r.password}\n`
              })
              const a = document.createElement('a')
              a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
              a.download = `بيانات-الدخول.csv`
              a.click()
            }}
            className="flex items-center gap-1.5 font-extrabold text-xs bg-navy text-white rounded-xl px-4 py-2.5"
          >
            <Download className="w-3.5 h-3.5" /> تنزيل CSV
          </button>
        )}
        <button onClick={onClose} className="flex-1 font-extrabold text-xs bg-amber-600 text-white rounded-xl px-4 py-2.5">
          اتسلمت، إخفاء نهائي
        </button>
      </div>
    </motion.div>
  )
}
