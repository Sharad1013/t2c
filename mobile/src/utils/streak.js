const DAY = 24 * 60 * 60 * 1000
const IST_OFFSET = 5.5 * 60 * 60 * 1000

// the backend counts streak days by the Indian calendar, so the app does too
const toIndianDay = (date) => Math.floor((new Date(date).getTime() + IST_OFFSET) / DAY)

// The backend adds a day to the streak only when someone logs in, not when they open the app.
export function getStreak(user) {
  const today = toIndianDay(Date.now())
  const lastDay = user?.lastActiveDate ? toIndianDay(user.lastActiveDate) : null
  const missed = lastDay === null || today - lastDay > 1
  const days = missed ? 0 : user.currentStreak || 0

  // the last 7 days, ending today; 1 January 1970 (day 0) was a Thursday
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = today - 6 + index
    return {
      day,
      label: 'TFSSMTW'[((day % 7) + 7) % 7],
      isToday: day === today,
      done: days > 0 && day <= lastDay && day > lastDay - days,
    }
  })

  return { days, best: Math.max(user?.longestStreak || 0, days), countedToday: lastDay === today, week }
}
