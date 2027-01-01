import * as Location from 'expo-location'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { createListing } from '../../api/resale'
import { SuccessMark } from '../../components/motion'
import PhotoPicker from '../../components/PhotoPicker'
import { Button, Card, Chips, Field, Input, Notice, Screen, styles as ui } from '../../components/ui'
import { useWaitLabel } from '../../hooks/useWaitLabel'
import { RENT_UNITS, TAG_FILTERS } from '../../utils/constants'
import { digitsOnly, firstProblem } from '../../utils/validation'

const TAGS = TAG_FILTERS.filter((tag) => tag.id !== 'all')

export default function NewListing() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', brand: '', description: '', stock: '1', tag: 'sale', unit: '', address: '' })
  const [images, setImages] = useState([])
  const [position, setPosition] = useState(null)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const buttonLabel = useWaitLabel(loading, 'Send for review', [
    'Uploading your photos…',
    'AI is checking your item…',
    'Almost done…',
  ])
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))

  const locate = async () => {
    setError('')
    setLocating(true)
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync()
      if (!granted) throw new Error('Location access is off. Turn it on for this app in your phone settings.')
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
      setPosition({ lat: coords.latitude.toFixed(6), lng: coords.longitude.toFixed(6) })
    } catch (err) {
      setError(err.message)
    } finally {
      setLocating(false)
    }
  }

  const submit = async () => {
    const problem = firstProblem(
      !images.length && 'Add at least one photo.',
      !form.name.trim() && 'Give your item a name.',
      form.tag === 'rent' && !form.unit && 'Choose how the rent is charged.',
      Number(form.stock) < 1 && 'Quantity must be at least 1.',
      !position && 'Add the item location.'
    )
    if (problem) return setError(problem)

    setError('')
    setLoading(true)
    try {
      await createListing({ ...form, unit: form.tag === 'rent' ? form.unit : '', ...position }, images)
      setDone(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <Screen title="Sent for review" back>
        <View style={ui.center}>
          <SuccessMark />
        </View>
        <Notice type="success" message="An admin will check your item, set the price and make it live. You can follow it in My listings." />
        <Button title="Done" onPress={() => router.back()} />
      </Screen>
    )
  }

  return (
    <Screen
      title="List an item"
      subtitle="An admin sets the price before it goes live"
      back
      footer={
        <>
          <Notice type="error" message={error} />
          <Button title={buttonLabel} onPress={submit} loading={loading} />
        </>
      }
    >
      <PhotoPicker label="Photos" hint="1 to 4 clear photos" images={images} onChange={setImages} max={4} disabled={loading} />
      <Field label="This item is">
        <Chips options={TAGS} value={form.tag} onChange={set('tag')} />
      </Field>
      {form.tag === 'rent' && (
        <Field label="Rent is charged">
          <Chips options={RENT_UNITS} value={form.unit} onChange={set('unit')} />
        </Field>
      )}
      <Input label="Item name" value={form.name} onChangeText={set('name')} placeholder="For example, wooden study table" />
      <Input label="Brand (optional)" value={form.brand} onChangeText={set('brand')} />
      <Input label="Quantity" value={form.stock} onChangeText={(text) => set('stock')(digitsOnly(text))} keyboardType="number-pad" />
      <Input
        label="Condition and details (optional)"
        value={form.description}
        onChangeText={set('description')}
        multiline
        hint="Left empty, AI writes this from your photos."
      />
      <Card>
        <Text style={ui.title}>Item location</Text>
        <Text style={ui.muted}>
          {position ? `Location added (${position.lat}, ${position.lng})` : 'Needed so buyers know where the item is.'}
        </Text>
        <Button
          title={position ? 'Update location' : 'Use my current location'}
          icon="locate-outline"
          variant="secondary"
          loading={locating}
          onPress={locate}
        />
        <Input label="Area or landmark (optional)" value={form.address} onChangeText={set('address')} />
      </Card>
    </Screen>
  )
}
