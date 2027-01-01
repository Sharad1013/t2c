import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { useCallback } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { getPickupHistory } from '../../api/pickups'
import HeaderActions from '../../components/HeaderActions'
import { Badge, Button, Card, Notice, Screen, SectionTitle, StatCard, styles as ui } from '../../components/ui'
import { Appear, Skeleton } from '../../components/motion'
import { StreakCard } from '../../components/Streak'
import { useAuth } from '../../context/AuthContext'
import { useLoad } from '../../hooks/useLoad'
import { colors, tint } from '../../theme'
import { PICKUP_STATUS } from '../../utils/constants'
import { estimateCoins, formatDate, titleCase, wasteLabel } from '../../utils/formatters'

const round = (value) => Math.round((value || 0) * 10) / 10

export default function UserHome() {
  const router = useRouter()
  const { user, refreshUser } = useAuth()

  const load = useCallback(async () => {
    const [history] = await Promise.all([getPickupHistory(), refreshUser()])
    return [...history.pickups].reverse() // the backend sends the oldest first
  }, [refreshUser])
  const { data: pickups, error, loading, refreshing, refresh } = useLoad(load)

  const active = pickups?.filter((pickup) => ['pending', 'assigned'].includes(pickup.status)).length ?? 0

  return (
    <Screen
      title={`Hi, ${titleCase(user?.firstName)}!`}
      subtitle="Your recycling dashboard"
      right={<HeaderActions />}
      refreshing={refreshing}
      onRefresh={refresh}
    >
      <Notice type="error" message={error} />

      <StreakCard />

      <Card style={styles.otpCard}>
        <Text style={ui.title}>Your Pickup OTP</Text>
        <Text style={styles.otp} selectable accessibilityLabel={`Pickup OTP ${user?.otp?.split('').join(' ')}`}>
          {user?.otp}
        </Text>
        <Text style={ui.hint}>Share it only with the inspector at your door, after they check your waste.</Text>
      </Card>

      <View style={ui.statGrid}>
        <StatCard icon="cash-outline" label="TrashCoins" value={user?.trashCoins ?? 0} note={`Worth ₹${user?.trashCoins ?? 0} in EcoStore`} color={colors.coin} />
        <StatCard icon="cube-outline" label="Total pickups" value={user?.totalPickups ?? 0} note={`${active} active`} color={colors.blue} />
        <StatCard icon="leaf-outline" label="Waste recycled" value={round(user?.wasteRecycled)} unit=" kg" note="Collected from you" />
        <StatCard icon="cloud-outline" label="CO₂ saved" value={round(user?.co2Saved)} unit=" kg" note="Estimated" color={colors.purple} />
      </View>

      <Button title="Schedule a pickup" icon="add-circle-outline" onPress={() => router.navigate('/user/schedule')} />

      <SectionTitle>Recent pickups</SectionTitle>
      {loading ? (
        <Skeleton count={2} />
      ) : !pickups?.length ? (
        <Card>
          <Text style={ui.muted}>No pickups yet. Schedule your first one to start earning coins.</Text>
        </Card>
      ) : (
        pickups.slice(0, 3).map((pickup, index) => (
          <Appear key={pickup._id} index={index}>
            <Card onPress={() => router.navigate('/user/history')} label="See this pickup in your history">
              <View style={ui.rowBetween}>
                <Badge {...PICKUP_STATUS[pickup.status]} />
                <Text style={styles.coins}>
                  <Ionicons name="cash-outline" size={14} /> {estimateCoins(pickup.wasteTypes)} coins
                </Text>
              </View>
              <Text style={ui.title}>{pickup.wasteTypes.map(wasteLabel).join(', ')}</Text>
              <Text style={ui.hint}>{formatDate(pickup.createdAt)}</Text>
            </Card>
          </Appear>
        ))
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  otpCard: { backgroundColor: tint(colors.coin, 0.1), borderColor: tint(colors.coin, 0.35), alignItems: 'center' },
  otp: { color: colors.coin, fontSize: 38, fontWeight: '800', letterSpacing: 9, fontVariant: ['tabular-nums'] },
  coins: { color: colors.coin, fontSize: 14, fontWeight: '600' },
})
