import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, Calendar, Coins, Flame, KeyRound, Leaf, Package, Recycle, Store, ShoppingBag } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getPickupHistory } from '../api/pickups'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import Alert from '../components/Alert'
import { estimateCoins } from '../utils/formatters'
import { GraphicFlame } from '../components/StreakBadge'

export default function Dashboard() {
  const { user } = useAuth()
  const location = useLocation()
  const [pickups, setPickups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showStreakCelebration, setShowStreakCelebration] = useState(Boolean(location.state?.streak))

  useEffect(() => {
    getPickupHistory()
      .then((data) => setPickups(data.pickups || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const totalPickups = pickups.length
  const completedPickups = pickups.filter((p) => p.status === 'picked_up').length
  const pendingPickups = pickups.filter((p) => p.status === 'pending' || p.status === 'assigned').length

  const recentPickups = [...pickups]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3)

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">
          Hi, {user?.firstName}! 👋
        </h1>
        <p className="mt-2 text-slate-400">
          Your recycling dashboard — track pickups, coins, and environmental impact.
        </p>
      </div>

      {showStreakCelebration && (
        <div className="mb-6 overflow-hidden rounded-2xl border border-orange-500/40 bg-gradient-to-r from-orange-500/20 via-amber-500/15 to-red-500/10 p-5 shadow-lg shadow-orange-500/10 animate-pop">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500/20 shadow-inner">
                <GraphicFlame active size={28} />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white sm:text-lg">
                  🔥 {user?.currentStreak ?? 1} Day Login Streak!
                </h3>
                <p className="mt-0.5 text-xs text-orange-200/90 sm:text-sm">
                  Welcome back! Your streak is burning bright. Log in daily to maintain your eco habit.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowStreakCelebration(false)}
              className="rounded-lg p-1.5 text-orange-300/70 hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Dismiss banner"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6">
          <Alert type="error" message={error} />
        </div>
      )}

      {user?.otp && (
        <div className="mb-8 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/15 to-orange-600/5 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-amber-500/20 p-3 text-amber-400">
                <KeyRound className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold">Your Pickup OTP</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Share this code with the inspector when they arrive for pickup verification.
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-black/20 px-6 py-4 text-center">
              <p className="text-xs font-medium uppercase tracking-widest text-amber-400/80">OTP</p>
              <p className="mt-1 font-display text-3xl font-bold tracking-[0.3em] text-white">
                {user.otp}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          icon={Flame}
          label="Login Streak"
          value={`${user?.currentStreak ?? 0} ${user?.currentStreak === 1 ? 'Day' : 'Days'}`}
          subtext={`Best: ${Math.max(user?.currentStreak ?? 0, user?.longestStreak ?? 0)} days`}
          accent="flame"
        />
        <StatCard icon={Coins} label="TrashCoins" value={user?.trashCoins ?? 0} subtext="Available balance" accent="coin" />
        <StatCard icon={Package} label="Total Pickups" value={totalPickups} subtext={`${pendingPickups} active · ${completedPickups} done`} accent="t2c" />
        <StatCard icon={Recycle} label="Waste Recycled" value={`${Number(user?.wasteRecycled ?? 0).toFixed(1)} kg`} subtext="From completed pickups" accent="blue" />
        <StatCard icon={Leaf} label="CO₂ Saved" value={`${Number(user?.co2Saved ?? 0).toFixed(1)} kg`} subtext="Approx. impact" accent="t2c" />
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/schedule"
          className="group flex items-center gap-4 rounded-2xl border border-t2c-500/30 bg-gradient-to-br from-t2c-500/20 to-emerald-600/5 p-5 transition hover:border-t2c-500/50"
        >
          <div className="rounded-xl bg-t2c-500 p-3 text-white shadow-lg shadow-t2c-500/30 transition group-hover:scale-105">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm">Schedule Pickup</h3>
            <p className="text-xs text-slate-400">Doorstep waste pickup</p>
          </div>
        </Link>

        <Link
          to="/history"
          className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-white/20"
        >
          <div className="rounded-xl bg-white/10 p-3 text-slate-300 transition group-hover:scale-105">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm">Pickup History</h3>
            <p className="text-xs text-slate-400">View and manage requests</p>
          </div>
        </Link>

        <Link
          to="/store"
          className="group flex items-center gap-4 rounded-2xl border border-coin-500/30 bg-gradient-to-br from-coin-500/15 to-emerald-600/5 p-5 transition hover:border-coin-500/50"
        >
          <div className="rounded-xl bg-coin-500 p-3 text-slate-950 shadow-lg shadow-coin-500/20 transition group-hover:scale-105">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm">EcoStore</h3>
            <p className="text-xs text-slate-400">Redeem with TrashCoins</p>
          </div>
        </Link>

        <Link
          to="/resale"
          className="group flex items-center gap-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 to-teal-600/5 p-5 transition hover:border-emerald-500/50"
        >
          <div className="rounded-xl bg-emerald-600 p-3 text-white shadow-lg shadow-emerald-600/20 transition group-hover:scale-105">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm">Resale Store</h3>
            <p className="text-xs text-slate-400">Sell & buy pre-loved goods</p>
          </div>
        </Link>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Recent Pickups</h2>
          <Link to="/history" className="text-sm text-t2c-400 hover:text-t2c-300">
            View all →
          </Link>
        </div>

        {recentPickups.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center">
            <Recycle className="mx-auto mb-4 h-12 w-12 text-slate-600" />
            <p className="text-slate-400">No pickups yet. Schedule your first one!</p>
            <Link
              to="/schedule"
              className="mt-4 inline-block rounded-xl bg-t2c-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-t2c-500"
            >
              Schedule Pickup
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {recentPickups.map((pickup) => (
              <div key={pickup._id} className="glass rounded-xl p-4">
                <div className="mb-2 flex flex-wrap gap-1">
                  {pickup.wasteTypes?.map((t) => (
                    <span key={t} className="rounded bg-white/5 px-2 py-0.5 text-xs capitalize text-slate-400">
                      {t}
                    </span>
                  ))}
                </div>
                <p className="text-sm capitalize text-slate-300">{pickup.status?.replace('_', ' ')}</p>
                <p className="mt-1 text-xs text-coin-400">~{estimateCoins(pickup.wasteTypes)} coins</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
