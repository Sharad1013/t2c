import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Coins, ShoppingBag } from 'lucide-react'

/**
 * CoinsBadge component for the Navbar.
 * Shortened pill showing the Coins icon and number.
 * Smoothly expands to show "{coins} TrashCoins" on hover, plus a tooltip with wallet details.
 */
export default function CoinsBadge({ coins = 0, compact = false }) {
  const [open, setOpen] = useState(false)

  return (
    <div
      className="relative group"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <Link
        to="/store"
        className={`relative flex items-center gap-1.5 rounded-full border border-coin-500/30 bg-coin-500/10 text-coin-400 transition-all duration-300 shadow-[0_0_10px_rgba(245,158,11,0.15)] hover:border-coin-400 hover:shadow-[0_0_16px_rgba(245,158,11,0.35)] cursor-pointer ${
          compact ? 'px-2 py-1 text-xs' : 'px-2.5 py-1.5 text-sm font-semibold'
        }`}
        aria-label={`${coins} TrashCoins`}
      >
        {/* Animated Coins Icon */}
        <Coins className={`shrink-0 transition-transform duration-300 group-hover:rotate-12 ${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'}`} />

        {/* Count */}
        <span className="font-display font-bold text-amber-300 group-hover:text-amber-200 transition-colors">
          {coins}
        </span>
      </Link>

      {/* Floating Tooltip */}
      <div
        className={`absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 transform transition-all duration-200 pointer-events-none ${
          open
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 -translate-y-1'
        }`}
      >
        <div className="w-52 rounded-2xl border border-coin-500/30 bg-slate-900/95 p-3.5 shadow-2xl shadow-coin-500/15 backdrop-blur-xl">
          {/* Top arrow */}
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-l border-t border-coin-500/30 bg-slate-900" />

          <div className="relative z-10 space-y-2">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-1.5">
                <Coins className="h-4 w-4 text-coin-400" />
                <span className="font-display text-sm font-bold text-white">
                  {coins} TrashCoins
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300">
              Redeem for discounts on sustainable essentials in the EcoStore.
            </p>

            <div className="flex items-center justify-between rounded-xl bg-white/5 px-2.5 py-1.5 text-[11px] text-coin-300/90">
              <span className="flex items-center gap-1">
                <ShoppingBag className="h-3 w-3" />
                <span>EcoStore</span>
              </span>
              <span className="text-[10px] text-slate-400">Click to redeem</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
