import { useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { confirmPickupOtp, deliverPickup, getInspectorPickups, verifyPickupImages } from '../api/pickups'
import { SuccessMark } from '../components/motion'
import PhotoPicker from '../components/PhotoPicker'
import { Button, Card, Gallery, Input, Loading, Notice, Screen, SectionTitle, styles as ui } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useLoad } from '../hooks/useLoad'
import { useWaitLabel } from '../hooks/useWaitLabel'
import { colors } from '../theme'
import { formatAddress } from '../utils/formatters'
import { digitsOnly } from '../utils/validation'

// mode "collect": photo check, then the household's OTP. mode "deliver": photo check only.
export default function PickupCheck() {
  const router = useRouter()
  const { id, mode } = useLocalSearchParams()
  const { user: inspector } = useAuth()
  const collecting = mode === 'collect'

  const [images, setImages] = useState([])
  const [otp, setOtp] = useState('')
  const [verdict, setVerdict] = useState(null)
  const [photosPassed, setPhotosPassed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const checkLabel = useWaitLabel(busy, 'Check photos', ['Uploading photos…', 'AI is comparing the photos…', 'Almost done…'])

  const load = useCallback(async () => {
    const pickups = await getInspectorPickups(inspector._id)
    const list = collecting ? pickups.currentAssignedPickups : pickups.currentPickedUpPickups
    const pickup = list?.find((item) => item._id === id)
    if (!pickup) throw new Error('This pickup is no longer waiting for this step.')
    return pickup
  }, [inspector._id, id, collecting])
  const { data: pickup, error, setError, loading } = useLoad(load)

  // photos may have passed earlier, before the app was closed
  const askForOtp = collecting && (photosPassed || pickup?.pickedUpImageUrls?.length > 0)

  const checkPhotos = async () => {
    setBusy(true)
    setError('')
    setVerdict(null)
    try {
      const result = await (collecting ? verifyPickupImages(id, images) : deliverPickup(id, images))
      setVerdict(result.verdict)
      if (collecting) setPhotosPassed(true)
      else setDone(true)
    } catch (err) {
      setVerdict(err.verdict || null)
      setError(err.message)
      if (err.verdict) setImages([]) // keep the photos when only the connection failed
    } finally {
      setBusy(false)
    }
  }

  const checkOtp = async () => {
    setBusy(true)
    setError('')
    try {
      await confirmPickupOtp(id, otp)
      setDone(true)
    } catch (err) {
      setError(err.message)
      setOtp('')
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <Screen title={collecting ? 'Picked up' : 'Delivered'}>
        <View style={ui.center}>
          <SuccessMark />
          <Text style={ui.emptyTitle}>{collecting ? 'Waste collected and verified' : 'Delivery verified. Nice work!'}</Text>
          <Text style={[ui.muted, ui.centerText]}>
            {collecting
              ? 'The household has received its coins. Now take the waste to the drop-off point.'
              : 'Your earnings have been updated.'}
          </Text>
        </View>
        <Button title="Back to home" onPress={() => router.back()} />
      </Screen>
    )
  }

  return (
    <Screen title={collecting ? 'Confirm pickup' : 'Complete delivery'} subtitle={pickup && formatAddress(pickup.address)} back>
      <Notice type="error" message={error}>
        {!askForOtp && !!verdict?.reason && (
          <Text style={ui.muted}>
            {verdict.reason} (match confidence {verdict.confidence}%)
          </Text>
        )}
      </Notice>

      {loading && <Loading />}

      {pickup && (
        <>
          {askForOtp ? (
            <Card>
              <Text style={styles.passed}>
                Photos matched{verdict ? ` with ${verdict.confidence}% confidence` : ''}
              </Text>
              <Input
                label="Household's 6-digit OTP"
                hint="Ask the household to open their Trash2Cash dashboard."
                value={otp}
                onChangeText={(text) => setOtp(digitsOnly(text))}
                keyboardType="number-pad"
                maxLength={6}
                style={styles.otp}
              />
              <Button title="Confirm pickup" onPress={checkOtp} loading={busy} disabled={otp.length !== 6} />
            </Card>
          ) : (
            <Card>
              <PhotoPicker
                cameraOnly
                label={collecting ? 'Photograph the waste at the door' : 'Photograph the waste at the drop-off point'}
                hint="Take 1 to 3 photos. AI compares them with the household's photos below."
                images={images}
                onChange={setImages}
                disabled={busy}
              />
              <Button
                title={checkLabel}
                onPress={checkPhotos}
                loading={busy}
                disabled={!images.length}
              />
            </Card>
          )}

          <SectionTitle>Household's photos</SectionTitle>
          {pickup.imageUrls?.length ? (
            <Gallery images={pickup.imageUrls} height={240} />
          ) : (
            <Notice type="warning" message="This request has no photos, so it can't be verified. Contact support." />
          )}
        </>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  passed: { color: colors.green, fontSize: 15, fontWeight: '600' },
  otp: { fontSize: 26, letterSpacing: 10, textAlign: 'center' },
})
