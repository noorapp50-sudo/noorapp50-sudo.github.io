import { AnimatePresence, motion } from 'framer-motion'
import { Check, DoorOpen, Minus, UserX, X } from 'lucide-react'
import { statusLabels, type Mark } from '../lib/date'

function Glyph({ mark }: { mark: Mark }) {
  const cls = 'w-[65%] h-[65%]'
  if (mark === 'p') return <Check className={cls} strokeWidth={3.2} />
  if (mark === 'a') return <X className={cls} strokeWidth={3.2} />
  if (mark === 'e') return <DoorOpen className={cls} strokeWidth={2.6} />
  if (mark === 's') return <UserX className={cls} strokeWidth={2.6} />
  return <Minus className={cls} strokeWidth={2.6} />
}

export function MarkButton({
  mark,
  review,
  onClick,
  small,
  big
}: {
  mark: Mark
  review?: boolean
  onClick?: () => void
  small?: boolean
  big?: boolean
}) {
  const size = big ? 'w-12 h-12 !rounded-2xl' : small ? 'w-9 h-9 !rounded-xl' : 'w-10 h-10 !rounded-xl'
  return (
    <motion.button
      whileTap={{ scale: 0.82 }}
      onClick={onClick}
      aria-label={`الحالة: ${statusLabels[mark]} — اضغط للتغيير`}
      className={`mk mk-${mark} ${size} ${review ? 'mark-review' : ''}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={mark}
          initial={{ scale: 0.4, opacity: 0, rotate: -30 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0.4, opacity: 0, rotate: 30 }}
          transition={{ duration: 0.14 }}
          className="inline-flex items-center justify-center w-full h-full"
        >
          <Glyph mark={mark} />
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}

export function MarkBadge({ mark, label, small }: { mark: Mark; label?: string; small?: boolean }) {
  return (
    <span className="flex flex-col items-center gap-1" title={statusLabels[mark]}>
      <span className={`mk mk-${mark} ${small ? 'w-8 h-8 !rounded-lg' : 'w-10 h-10'}`}>
        <Glyph mark={mark} />
      </span>
      {label && <span className="text-[9px] font-bold t3">{label}</span>}
    </span>
  )
}
