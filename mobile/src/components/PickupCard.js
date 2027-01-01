import Ionicons from '@expo/vector-icons/Ionicons'
import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { colors, tint } from '../theme'
import { CANCEL_WINDOW_MS, PICKUP_STATUS } from '../utils/constants'
import { estimateCoins, formatAddress, formatDateTime, titleCase, wasteLabel } from '../utils/formatters'
import { Badge, Button, Card, styles as ui } from './ui'

function useSecondsToCancel(pickup) {
  const getLeft = () => Math.ceil((new Date(pickup.createdAt).getTime() + CANCEL_WINDOW_MS - Date.now()) / 1000)
  const [left, setLeft] = useState(getLeft)
  const open = left > 0
  useEffect(() => {
    if (!open) return
    const timer = setInterval(() => setLeft(getLeft()), 500)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pickup.createdAt])
  return pickup.status === 'pending' ? Math.min(left, CANCEL_WINDOW_MS / 1000) : 0
}

export default function PickupCard({ pickup, onCancel, cancelling }) {
  const secondsLeft = useSecondsToCancel(pickup)
  const ai = pickup.aiAnalysis

  return (
    <Card>
      <View style={ui.rowBetween}>
        <Badge {...PICKUP_STATUS[pickup.status]} />
        <Text style={styles.coins}>{estimateCoins(pickup.wasteTypes)} coins</Text>
      </View>
      <Text style={ui.title}>{pickup.wasteTypes.map(wasteLabel).join(', ')}</Text>

      {pickup.imageUrls?.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={ui.row}>
          {pickup.imageUrls.map((uri, index) => (
            <Image key={uri} source={{ uri }} style={styles.photo} accessibilityLabel={`Waste photo ${index + 1}`} />
          ))}
        </ScrollView>
      )}

      <View style={ui.row}>
        <Ionicons name="location-outline" size={16} color={colors.textMuted} />
        <Text style={[ui.muted, ui.flex]}>{formatAddress(pickup.address)}</Text>
      </View>
      <View style={ui.row}>
        <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
        <Text style={ui.muted}>{formatDateTime(pickup.createdAt)}</Text>
      </View>
      {!!pickup.notes && <Text style={ui.body}>“{pickup.notes}”</Text>}

      {!!ai?.wasteType && (
        <View style={styles.ai}>
          <Text style={styles.aiTitle}>AI analysis</Text>
          <Text style={ui.body}>
            {titleCase(ai.wasteType)} · about {ai.estimatedWeightKg} kg · {ai.isRecyclable ? 'recyclable' : 'not recyclable'} ·{' '}
            {ai.confidence} confidence
          </Text>
          {!!ai.description && <Text style={ui.hint}>{ai.description}</Text>}
        </View>
      )}

      {onCancel && secondsLeft > 0 && (
        <Button title={`Cancel pickup (${secondsLeft}s)`} variant="danger" loading={cancelling} onPress={() => onCancel(pickup)} />
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  coins: { color: colors.coin, fontSize: 14, fontWeight: '600' },
  photo: { width: 110, height: 84, borderRadius: 12, backgroundColor: colors.raised },
  ai: { gap: 4, padding: 12, borderRadius: 14, backgroundColor: tint(colors.green, 0.07) },
  aiTitle: { color: colors.green, fontSize: 13, fontWeight: '700' },
})
