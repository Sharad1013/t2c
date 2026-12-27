import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Trophy } from 'lucide-react'

/**
 * Animated SVG Flame Graphic with multi-layered fire gradients and flicker effects.
 */
export function GraphicFlame({ active = true, size = 20, className = '' }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Ambient glow behind the flame */}
      {active && (
        <span
          className="absolute inset-0 rounded-full bg-gradient-to-t from-orange-600 via-amber-500 to-yellow-400 blur-sm opacity-60 animate-flame-glow"
          style={{ width: size * 1.2, height: size * 1.2 }}
        />
      )}

      {/* Dynamic Animated Flame SVG */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 ${active ? 'animate-flame' : 'opacity-70'}`}
      >
        <defs>
          <linearGradient id="flameOuter" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="35%" stopColor="#f97316" />
            <stop offset="85%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
          <linearGradient id="flameInner" x1="12" y1="10" x2="12" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#fef08a" />
            <stop offset="80%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <filter id="flameBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Flame Silhouette */}
        <path
          d="M12 2C11.5 4.5 10 6.5 8 8C5.5 9.8 4 12.7 4 15.5C4 19.1 7.1 22 11 22C16 22 19.5 18.5 19.5 14C19.5 9.5 15.5 6.5 15 3.5C14.5 5.5 13.5 7 12 8C12 5.5 12.3 3.5 12 2Z"
          fill="url(#flameOuter)"
          filter="url(#flameBlur)"
        />

        {/* Inner Bright Core */}
        <path
          d="M12 11C11.2 12.5 10 13.8 9.5 15.5C9 17.2 10.2 19.5 12.2 19.5C14.5 19.5 15.8 17.5 15.5 15C15.2 13 13.5 12.2 13 11C12.7 11.8 12.3 12.2 12 11Z"
          fill="url(#flameInner)"
        />
      </svg>

      {/* Little floating ember spark when active */}
      {active && (
        <span className="absolute -top-1 -right-0.5 h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_4px_#fde047] animate-ember" />
      )}
    </div>
  )
}

/**
 * StreakBadge component for the Navbar.
 * Displays shortened pill (Flame icon + streak count).
 * Expands smoothly on hover and displays tooltip with streak stats.
 */
export default function StreakBadge({ streak = 0, longestStreak = 0, compact = false }) {
  const [open, setOpen] = useState(false)
  const isBurning = streak > 0

  return (
    <div
      className="relative group"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <Link
        to="/dashboard"
        className={`relative flex items-center gap-1.5 rounded-full border transition-all duration-300 cursor-pointer ${
          isBurning
            ? 'border-orange-500/40 bg-gradient-to-r from-orange-500/15 via-amber-500/15 to-red-500/10 text-orange-300 shadow-[0_0_12px_rgba(249,115,22,0.22)] hover:border-orange-400 hover:shadow-[0_0_18px_rgba(249,115,22,0.4)]'
            : 'border-slate-700/60 bg-slate-800/40 text-slate-400 hover:border-slate-600'
        } ${compact ? 'px-2 py-1 text-xs' : 'px-2.5 py-1.5 text-sm font-semibold'}`}
        aria-label={`${streak} day streak`}
      >
        {/* Animated Flame */}
        <GraphicFlame active={isBurning} size={compact ? 16 : 18} />

        {/* Count */}
        <span
          className={`font-display font-bold tracking-tight transition-colors ${
            isBurning ? 'text-amber-300 group-hover:text-amber-200' : 'text-slate-400'
          }`}
        >
          {streak}
        </span>
      </Link>

      {/* Floating Animated Tooltip Dropdown */}
      <div
        className={`absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 transform transition-all duration-200 pointer-events-none ${
          open
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 -translate-y-1'
        }`}
      >
        <div className="w-56 rounded-2xl border border-orange-500/30 bg-slate-900/95 p-3.5 shadow-2xl shadow-orange-500/20 backdrop-blur-xl">
          {/* Top arrow */}
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-l border-t border-orange-500/30 bg-slate-900" />

          <div className="relative z-10 space-y-2">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-orange-400 animate-flame" />
                <span className="font-display text-sm font-bold text-white">
                  {streak} {streak === 1 ? 'Day Streak' : 'Days Streak'}
                </span>
              </div>
              <span className="inline-flex items-center rounded-full bg-orange-500/20 px-2 py-0.5 text-[10px] font-semibold text-orange-300">
                Active 🔥
              </span>
            </div>

            <p className="text-xs text-slate-300">
              {streak > 0
                ? "You're on fire! Log in daily to keep your recycling streak alive."
                : 'Log in daily to start and grow your recycling streak!'}
            </p>

            <div className="flex items-center justify-between rounded-xl bg-white/5 px-2.5 py-1.5 text-[11px] text-slate-400">
              <div className="flex items-center gap-1 text-amber-300/90">
                <Trophy className="h-3 w-3" />
                <span>Best Record:</span>
              </div>
              <span className="font-bold text-white">
                {Math.max(streak, longestStreak || 0)} {Math.max(streak, longestStreak || 0) === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
