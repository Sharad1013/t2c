import { useEffect, useRef, useState } from 'react'
import { Headphones, Mail, Phone, X } from 'lucide-react'

const SUPPORT_PHONE = '+91-8105801491'
const SUPPORT_PHONE_HREF = 'tel:+918105801491'
const SUPPORT_EMAIL = 'sharadsinha8789@gmail.com'
const SUPPORT_MAIL_HREF = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Trash2Cash Support Request')}`

export default function SupportWidget() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!open) return

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="fixed bottom-5 left-5 z-40 flex flex-col items-start gap-2.5">
      {/* Slide-open Support Options Panel */}
      <div
        className={`w-72 origin-bottom-left rounded-2xl border border-white/10 bg-slate-900/95 p-3 shadow-2xl shadow-black/50 backdrop-blur-xl transition-all duration-300 ease-out ${
          open
            ? 'translate-y-0 scale-100 opacity-100 pointer-events-auto'
            : 'translate-y-4 scale-95 opacity-0 pointer-events-none'
        }`}
        aria-hidden={!open}
      >
        <div className="mb-2.5 flex items-center justify-between border-b border-white/10 px-1 pb-2">
          <div>
            <p className="font-display text-sm font-bold text-white">Need Help?</p>
            <p className="text-[11px] text-slate-400">Reach out to Trash2Cash Support</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Close support menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2">
          <a
            href={SUPPORT_PHONE_HREF}
            className="group flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-2.5 transition hover:border-t2c-500/40 hover:bg-t2c-500/10"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-t2c-500/20 text-t2c-400 transition group-hover:bg-t2c-500 group-hover:text-white">
              <Phone className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-400">Call Support</p>
              <p className="truncate text-xs font-semibold text-white group-hover:text-t2c-300">
                {SUPPORT_PHONE}
              </p>
            </div>
          </a>

          <a
            href={SUPPORT_MAIL_HREF}
            className="group flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-2.5 transition hover:border-blue-500/40 hover:bg-blue-500/10"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400 transition group-hover:bg-blue-500 group-hover:text-white">
              <Mail className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-400">Email Support</p>
              <p className="truncate text-xs font-semibold text-white group-hover:text-blue-300">
                {SUPPORT_EMAIL}
              </p>
            </div>
          </a>
        </div>
      </div>

      {/* Bottom-Left Floating Support Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Toggle support options"
        className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold shadow-xl backdrop-blur-md transition-all duration-200 ${
          open
            ? 'border-t2c-400/50 bg-t2c-600 text-white shadow-t2c-500/30'
            : 'border-white/15 bg-slate-900/90 text-slate-100 hover:border-t2c-500/40 hover:bg-slate-800 hover:text-t2c-300 shadow-black/40'
        }`}
      >
        {open ? (
          <X className="h-4 w-4" />
        ) : (
          <Headphones className="h-4 w-4 text-t2c-400" />
        )}
        <span>Support</span>
      </button>
    </div>
  )
}
