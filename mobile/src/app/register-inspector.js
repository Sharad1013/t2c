import { useRouter } from 'expo-router'
import { useState } from 'react'
import { registerInspector } from '../api/inspector'
import AddressFields from '../components/AddressFields'
import DateField from '../components/DateField'
import PhotoPicker from '../components/PhotoPicker'
import { Button, Input, Notice, Screen, SectionTitle, Select } from '../components/ui'
import { VEHICLE_TYPES } from '../utils/constants'
import { toDateString } from '../utils/formatters'
import { checkAddress, checkEmail, checkPassword, checkPhone, digitsOnly, firstProblem } from '../utils/validation'

export default function RegisterInspector() {
  const router = useRouter()
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', phone: '',
    aadhaar: '', pan: '',
    vehicleType: '', vehicleName: '', vehicleNumber: '',
    accountHolder: '', accountNumber: '', ifsc: '', upi: '',
  })
  const [birthDate, setBirthDate] = useState(null)
  const [address, setAddress] = useState({ street: '', city: '', state: '', pincode: '' })
  const [photos, setPhotos] = useState({ profilePhoto: [], aadhaarFront: [], aadhaarBack: [], panImage: [], rcImage: [] })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))
  const setPhoto = (key) => (images) => setPhotos((prev) => ({ ...prev, [key]: images }))

  const submit = async () => {
    const problem = firstProblem(
      !form.fullName.trim() && 'Enter your full name.',
      checkPhone(form.phone),
      checkEmail(form.email),
      checkPassword(form.password),
      !birthDate && 'Choose your date of birth.',
      checkAddress(address),
      !form.aadhaar && !form.pan && 'Enter your Aadhaar or PAN number.',
      form.aadhaar && form.aadhaar.length !== 12 && 'Aadhaar number must be 12 digits.',
      form.pan && form.pan.length !== 10 && 'PAN must be 10 characters.',
      !form.vehicleType && 'Choose your vehicle type.'
    )
    if (problem) return setError(problem)

    setError('')
    setLoading(true)
    try {
      const fields = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone,
        dateOfBirth: toDateString(birthDate),
        'address.street': address.street,
        'address.city': address.city.trim(), // must match the household's city exactly
        'address.state': address.state,
        'address.pincode': address.pincode,
        'kyc.aadhaar.number': form.aadhaar,
        'kyc.pan.number': form.pan,
        'vehicle.type': form.vehicleType,
        'vehicle.name': form.vehicleName,
        'vehicle.registrationNumber': form.vehicleNumber,
        'bankDetails.accountHolderName': form.accountHolder,
        'bankDetails.accountNumber': form.accountNumber,
        'bankDetails.ifscCode': form.ifsc,
        'bankDetails.upiId': form.upi,
      }
      const files = Object.entries(photos).flatMap(([field, images]) => images.map((image) => ({ field, image })))
      await registerInspector(fields, files)
      router.replace({
        pathname: '/login',
        params: { message: 'Application sent. Log in any time to see its status.' },
      })
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <Screen
      title="Become an inspector"
      subtitle="Earn for every pickup you deliver"
      back
      footer={
        <>
          <Notice type="error" message={error} />
          <Button title="Send application" onPress={submit} loading={loading} />
        </>
      }
    >
      <SectionTitle>Personal details</SectionTitle>
      <Input label="Full name" value={form.fullName} onChangeText={set('fullName')} autoComplete="name" />
      <Input label="Phone" value={form.phone} onChangeText={(text) => set('phone')(digitsOnly(text))} keyboardType="phone-pad" maxLength={12} />
      <Input label="Email" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
      <Input label="Password" hint="At least 6 characters" value={form.password} onChangeText={set('password')} secureTextEntry autoCapitalize="none" autoComplete="new-password" />
      <DateField label="Date of birth" value={birthDate} onChange={setBirthDate} maximumDate={new Date()} initialDate={new Date(2000, 0, 1)} />
      <PhotoPicker cameraOnly label="Profile photo (optional)" images={photos.profilePhoto} onChange={setPhoto('profilePhoto')} max={1} />

      <SectionTitle>Address</SectionTitle>
      <AddressFields address={address} onChange={setAddress} />

      <SectionTitle>Identity</SectionTitle>
      <Notice type="info" message="Give your Aadhaar number, your PAN, or both." />
      <Input label="Aadhaar number" value={form.aadhaar} onChangeText={(text) => set('aadhaar')(digitsOnly(text))} keyboardType="number-pad" maxLength={12} />
      <PhotoPicker cameraOnly label="Aadhaar front (optional)" images={photos.aadhaarFront} onChange={setPhoto('aadhaarFront')} max={1} />
      <PhotoPicker cameraOnly label="Aadhaar back (optional)" images={photos.aadhaarBack} onChange={setPhoto('aadhaarBack')} max={1} />
      <Input label="PAN" value={form.pan} onChangeText={(text) => set('pan')(text.toUpperCase())} autoCapitalize="characters" autoCorrect={false} maxLength={10} />
      <PhotoPicker cameraOnly label="PAN card (optional)" images={photos.panImage} onChange={setPhoto('panImage')} max={1} />

      <SectionTitle>Vehicle</SectionTitle>
      <Select label="Vehicle type" value={form.vehicleType} options={VEHICLE_TYPES} onChange={set('vehicleType')} />
      <Input label="Vehicle name (optional)" value={form.vehicleName} onChangeText={set('vehicleName')} />
      <Input label="Registration number (optional)" value={form.vehicleNumber} onChangeText={set('vehicleNumber')} autoCapitalize="characters" autoCorrect={false} />
      <PhotoPicker cameraOnly label="Registration certificate (optional)" images={photos.rcImage} onChange={setPhoto('rcImage')} max={1} />

      <SectionTitle>Payout details (optional)</SectionTitle>
      <Input label="Account holder name" value={form.accountHolder} onChangeText={set('accountHolder')} />
      <Input label="Account number" value={form.accountNumber} onChangeText={(text) => set('accountNumber')(digitsOnly(text))} keyboardType="number-pad" />
      <Input label="IFSC code" value={form.ifsc} onChangeText={set('ifsc')} autoCapitalize="characters" autoCorrect={false} />
      <Input label="UPI ID" value={form.upi} onChangeText={set('upi')} autoCapitalize="none" autoCorrect={false} />
    </Screen>
  )
}
