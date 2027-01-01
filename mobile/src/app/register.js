import { useRouter } from 'expo-router'
import { useState } from 'react'
import { registerUser } from '../api/auth'
import AddressFields from '../components/AddressFields'
import { Button, Input, Notice, Screen, SectionTitle } from '../components/ui'
import { checkAddress, checkEmail, checkPassword, checkPhone, digitsOnly, firstProblem } from '../utils/validation'

const isName = (name) => name.trim().length >= 2 && name.trim().length <= 25

export default function Register() {
  const router = useRouter()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    password: '',
    address: { street: '', city: '', state: '', pincode: '', country: 'India' },
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async () => {
    const problem = firstProblem(
      (!isName(form.firstName) || !isName(form.lastName)) && 'First and last name must be 2 to 25 letters each.',
      checkPhone(form.phone),
      checkEmail(form.email),
      checkPassword(form.password),
      checkAddress(form.address)
    )
    if (problem) return setError(problem)

    setError('')
    setLoading(true)
    try {
      await registerUser({ ...form, email: form.email.trim().toLowerCase() })
      router.replace({ pathname: '/login', params: { message: 'Account created. You can log in now.' } })
    } catch (err) {
      setError(
        err.message.includes('E11000') ? 'This phone number is already registered.' : err.message
      )
      setLoading(false)
    }
  }

  return (
    <Screen
      title="Create an account"
      subtitle="For households"
      back
      footer={
        <>
          <Notice type="error" message={error} />
          <Button title="Create account" onPress={submit} loading={loading} />
        </>
      }
    >
      <SectionTitle>Your details</SectionTitle>
      <Input label="First name" value={form.firstName} onChangeText={set('firstName')} autoComplete="given-name" />
      <Input label="Last name" value={form.lastName} onChangeText={set('lastName')} autoComplete="family-name" />
      <Input
        label="Phone"
        value={form.phone}
        onChangeText={(text) => set('phone')(digitsOnly(text))}
        keyboardType="phone-pad"
        maxLength={12}
        autoComplete="tel"
      />
      <Input
        label="Email"
        value={form.email}
        onChangeText={set('email')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
      />
      <Input
        label="Password"
        hint="At least 6 characters"
        value={form.password}
        onChangeText={set('password')}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
      />
      <SectionTitle>Pickup address</SectionTitle>
      <AddressFields address={form.address} onChange={set('address')} />
    </Screen>
  )
}
