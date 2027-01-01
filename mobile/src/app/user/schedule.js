import { useRouter } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { createPickup } from '../../api/pickups'
import HeaderActions from '../../components/HeaderActions'
import { Appear, softChange, Touchable } from '../../components/motion'
import PhotoPicker from '../../components/PhotoPicker'
import { Button, Card, Input, Notice, Screen, SectionTitle, styles as ui } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useWaitLabel } from '../../hooks/useWaitLabel'
import { colors, tint } from '../../theme'
import { WASTE_TYPES } from '../../utils/constants'
import { estimateCoins, formatAddress } from '../../utils/formatters'
import { firstProblem } from '../../utils/validation'

export default function Schedule() {
  const router = useRouter()
  const { user } = useAuth()
  const [wasteTypes, setWasteTypes] = useState([])
  const [images, setImages] = useState([])
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const buttonLabel = useWaitLabel(loading, 'Request pickup', [
    'Uploading your photos…',
    'AI is checking your photos…',
    'Almost done…',
  ])

  const toggle = (id) =>
    setWasteTypes((prev) => (prev.includes(id) ? prev.filter((type) => type !== id) : [...prev, id]))

  const submit = async () => {
    const problem = firstProblem(
      !wasteTypes.length && 'Choose at least one waste type.',
      // the inspector's photos are matched with these, so a pickup without one can never be completed
      !images.length && 'Add at least one photo of your waste.'
    )
    if (problem) return setError(problem)

    setError('')
    setLoading(true)
    try {
      await createPickup({ wasteTypes, notes: notes.trim(), images })
      setWasteTypes([])
      setImages([])
      setNotes('')
      router.navigate({ pathname: '/user/history', params: { created: String(Date.now()) } })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Screen title="Schedule a pickup" subtitle="We'll alert inspectors in your city" right={<HeaderActions />}>
      <Card>
        <View style={ui.rowBetween}>
          <Text style={ui.title}>Pickup address</Text>
          <Text style={styles.link} accessibilityRole="link" onPress={() => router.push('/profile')} suppressHighlighting>
            Change
          </Text>
        </View>
        <Text style={ui.body}>{formatAddress(user?.address)}</Text>
      </Card>

      <SectionTitle>What are you giving?</SectionTitle>
      <View style={ui.statGrid}>
        {WASTE_TYPES.map((type) => {
          const active = wasteTypes.includes(type.id)
          return (
            <Touchable
              key={type.id}
              onPress={() => toggle(type.id)}
              disabled={loading}
              accessibilityRole="checkbox"
              accessibilityLabel={`${type.label}, ${type.coins} coins`}
              accessibilityState={{ checked: active }}
              style={[ui.card, styles.type, active && styles.typeActive, softChange]}
            >
              {active && (
                <Appear pop style={styles.check}>
                  <Ionicons name="checkmark-circle" size={22} color={colors.green} />
                </Appear>
              )}
              <Text style={styles.typeIcon}>{type.icon}</Text>
              <Text style={ui.title}>{type.label}</Text>
              <Text style={styles.coins}>{type.coins} coins</Text>
            </Touchable>
          )
        })}
      </View>

      <PhotoPicker
        label="Photos of your waste"
        hint="Add 1 to 3 photos. AI estimates the type and weight, and the inspector's photos are matched with these."
        images={images}
        onChange={setImages}
        disabled={loading}
      />
      <Input label="Note for the inspector (optional)" value={notes} onChangeText={setNotes} multiline placeholder="For example, the bags are near the gate" />

      {wasteTypes.length > 0 && (
        <Notice type="info" message={`You'll earn ${estimateCoins(wasteTypes)} TrashCoins once the pickup is confirmed.`} />
      )}
      <Notice type="error" message={error} />
      <Button title={buttonLabel} onPress={submit} loading={loading} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  type: { flexGrow: 1, flexBasis: '45%', gap: 4 },
  typeActive: { borderColor: colors.green, backgroundColor: tint(colors.green, 0.12) },
  check: { position: 'absolute', top: 12, right: 12 },
  typeIcon: { fontSize: 24 },
  coins: { color: colors.coin, fontSize: 13, fontWeight: '600' },
  link: { color: colors.green, fontSize: 15, fontWeight: '600', paddingVertical: 6 },
})
