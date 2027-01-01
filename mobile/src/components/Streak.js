import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useAuth } from '../context/AuthContext'
import { colors, tint } from '../theme'
import { getStreak } from '../utils/streak'
import { Appear, CountUp, Flame, Touchable } from './motion'
import Sheet from './Sheet'
import { Button, styles as ui } from './ui'

const dayWord = (count) => (count === 1 ? 'day' : 'days')

function StreakDetails({ inSheet = false }) {
  const { user, logout } = useAuth()
  const { days, best, countedToday, week } = getStreak(user)

  return (
    <>
      <View style={styles.top}>
        <Flame size={inSheet ? 68 : 52} active={days > 0} />
        <View style={ui.flex}>
          <View style={styles.count}>
            <CountUp value={days} style={styles.number} />
            <Text style={ui.title}>day streak</Text>
          </View>
          <Text style={styles.best}>
            Best: {best} {dayWord(best)}
          </Text>
        </View>
      </View>

      <View style={styles.week}>
        {week.map(({ day, label, isToday, done }, index) => (
          <View key={day} style={styles.day}>
            <Text style={[styles.dayLabel, isToday && styles.todayLabel]}>{label}</Text>
            <View style={[styles.circle, isToday && styles.today, done && styles.done]}>
              {done && (
                <Appear pop delay={150} index={index}>
                  <Ionicons name="checkmark" size={17} color="#431407" />
                </Appear>
              )}
            </View>
          </View>
        ))}
      </View>

      <Text style={ui.muted}>
        {countedToday
          ? 'Today is counted. Log in again tomorrow to keep it going.'
          : `Today isn't counted yet. Log in again to ${days > 0 ? 'keep your streak' : 'start a new streak'}.`}
      </Text>
      {!countedToday && (
        <Button title="Log in to count today" icon="flame" onPress={() => logout('Log in to count today in your streak.')} />
      )}
    </>
  )
}

export const StreakCard = () => (
  <View style={[ui.card, styles.card]}>
    <StreakDetails />
  </View>
)

// the flame at the top of the main screens
export function StreakPill() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const { days, countedToday } = getStreak(user)

  return (
    <>
      <Touchable
        onPress={() => setOpen(true)}
        scale={0.92}
        accessibilityRole="button"
        accessibilityLabel={`${days} day streak`}
        style={styles.pill}
      >
        <Flame size={20} active={days > 0} />
        <Text style={styles.pillText}>{days}</Text>
        {!countedToday && <View style={styles.alert} />}
      </Touchable>
      <Sheet open={open} onClose={() => setOpen(false)}>
        <View style={styles.sheet}>
          <StreakDetails inSheet />
        </View>
      </Sheet>
    </>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: tint(colors.orange, 0.09), borderColor: tint(colors.orange, 0.35), gap: 14 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  count: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  number: { color: colors.orange, fontSize: 40, fontWeight: '800', fontVariant: ['tabular-nums'] },
  best: { color: colors.textMuted, fontSize: 14 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 6 },
  dayLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  todayLabel: { color: colors.orange },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  today: { borderWidth: 2, borderColor: colors.orange },
  done: { backgroundColor: colors.orange },
  pill: {
    height: 42,
    borderRadius: 13,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: tint(colors.orange, 0.35),
    backgroundColor: tint(colors.orange, 0.12),
  },
  pillText: { color: colors.orange, fontSize: 16, fontWeight: '800' },
  alert: { position: 'absolute', top: -3, right: -3, width: 10, height: 10, borderRadius: 5, backgroundColor: '#dc2626' },
  sheet: { gap: 18, paddingHorizontal: 20, paddingBottom: 12 },
})
