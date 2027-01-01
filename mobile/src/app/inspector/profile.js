import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { updateInspectorProfile } from '../../api/inspector'
import AddressFields from '../../components/AddressFields'
import PhotoPicker from '../../components/PhotoPicker'
import { Button, Input, Notice, Screen, SectionTitle, Select, styles as ui } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { colors } from '../../theme'
import { VEHICLE_TYPES } from '../../utils/constants'
import { checkAddress, checkPhone, digitsOnly, firstProblem } from '../../utils/validation'

const getGroups = (inspector) => ({
  address: { street: '', city: '', state: '', pincode: '', ...pick(inspector.address, ['street', 'city', 'state', 'pincode']) },
  vehicle: { type: '', name: '', registrationNumber: '', ...pick(inspector.vehicle, ['type', 'name', 'registrationNumber']) },
  bankDetails: {
    accountHolderName: '', accountNumber: '', ifscCode: '', upiId: '',
    ...pick(inspector.bankDetails, ['accountHolderName', 'accountNumber', 'ifscCode', 'upiId']),
  },
})

function pick(source, keys) {
  return Object.fromEntries(keys.filter((key) => source?.[key]).map((key) => [key, source[key]]))
}

export default function InspectorProfile() {
  const router = useRouter()
  const { user: inspector, setUser, logout } = useAuth()
  const [name, setName] = useState(inspector.fullName || '')
  const [phone, setPhone] = useState(inspector.phone || '')
  const [groups, setGroups] = useState(() => getGroups(inspector))
  const [photo, setPhoto] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (group, key) => (value) =>
    setGroups((prev) => ({ ...prev, [group]: { ...prev[group], [key]: value } }))

  const save = async () => {
    setMessage('')
    const problem = firstProblem(!name.trim() && 'Enter your full name.', checkPhone(digitsOnly(phone)), checkAddress(groups.address))
    if (problem) return setError(problem)

    // The backend replaces a whole group (address, vehicle, bank) when it gets any part of it.
    // So send a group only when something in it changed, and then send all of it.
    const saved = getGroups(inspector)
    const fields = { fullName: name.trim(), phone: digitsOnly(phone) }
    Object.entries(groups).forEach(([group, values]) => {
      if (JSON.stringify(values) === JSON.stringify(saved[group])) return
      Object.entries(values).forEach(([key, value]) => {
        fields[`${group}.${key}`] = value.trim()
      })
    })

    setError('')
    setSaving(true)
    try {
      const data = await updateInspectorProfile(fields, photo[0])
      setUser(data.inspector)
      setGroups(getGroups(data.inspector))
      setPhoto([])
      setMessage('Profile updated.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const { address, vehicle, bankDetails } = groups
  return (
    <Screen title="Your profile" subtitle={inspector.email}>
      {!!inspector.profilePhoto && !photo.length && (
        <View style={ui.row}>
          <Image transition={250} source={{ uri: inspector.profilePhoto }} style={styles.photo} accessibilityLabel="Your profile photo" />
        </View>
      )}
      <PhotoPicker cameraOnly label="Change profile photo" images={photo} onChange={setPhoto} max={1} />
      <Input label="Full name" value={name} onChangeText={setName} />
      <Input label="Phone" value={phone} onChangeText={(text) => setPhone(digitsOnly(text))} keyboardType="phone-pad" maxLength={12} />

      <SectionTitle>Address</SectionTitle>
      <AddressFields address={address} onChange={(next) => setGroups((prev) => ({ ...prev, address: next }))} />

      <SectionTitle>Vehicle</SectionTitle>
      <Select label="Vehicle type" value={vehicle.type} options={VEHICLE_TYPES} onChange={set('vehicle', 'type')} />
      <Input label="Vehicle name" value={vehicle.name} onChangeText={set('vehicle', 'name')} />
      <Input label="Registration number" value={vehicle.registrationNumber} onChangeText={set('vehicle', 'registrationNumber')} autoCapitalize="characters" autoCorrect={false} />

      <SectionTitle>Payout details</SectionTitle>
      <Input label="Account holder name" value={bankDetails.accountHolderName} onChangeText={set('bankDetails', 'accountHolderName')} />
      <Input label="Account number" value={bankDetails.accountNumber} onChangeText={set('bankDetails', 'accountNumber')} keyboardType="number-pad" />
      <Input label="IFSC code" value={bankDetails.ifscCode} onChangeText={set('bankDetails', 'ifscCode')} autoCapitalize="characters" autoCorrect={false} />
      <Input label="UPI ID" value={bankDetails.upiId} onChangeText={set('bankDetails', 'upiId')} autoCapitalize="none" autoCorrect={false} />

      <Notice type="error" message={error} />
      <Notice type="success" message={message} />
      <Button title="Save changes" onPress={save} loading={saving} />
      <Button title="Contact support" icon="headset" variant="secondary" onPress={() => router.push('/support')} />
      <Button title="Log out" icon="log-out-outline" variant="secondary" onPress={() => logout()} />
    </Screen>
  )
}

const styles = StyleSheet.create({ photo: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.raised } })
