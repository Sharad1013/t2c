import { useRouter } from 'expo-router'
import { useState } from 'react'
import { updateUser } from '../api/auth'
import AddressFields from '../components/AddressFields'
import { StreakCard } from '../components/Streak'
import { Button, Input, Notice, Screen, SectionTitle } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { fullName, titleCase } from '../utils/formatters'
import { checkAddress, checkEmail, checkPassword, checkPhone, digitsOnly, firstProblem } from '../utils/validation'

export default function Profile() {
  const router = useRouter()
  const { user, setUser, logout } = useAuth()
  const [form, setForm] = useState(() => ({
    firstName: titleCase(user.firstName),
    lastName: titleCase(user.lastName),
    phone: user.phone,
    email: user.email,
    password: '',
    address: { street: '', city: '', state: '', pincode: '', country: 'India', ...user.address },
  }))
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))

  const save = async () => {
    setMessage('')
    const problem = firstProblem(
      (form.firstName.trim().length < 2 || form.lastName.trim().length < 2) && 'First and last name need at least 2 letters.',
      checkPhone(digitsOnly(form.phone)),
      checkEmail(form.email),
      form.password && checkPassword(form.password),
      checkAddress(form.address)
    )
    if (problem) return setError(problem)

    setError('')
    setSaving(true)
    try {
      const { password, ...details } = form
      const data = await updateUser({
        ...details,
        email: form.email.trim().toLowerCase(),
        ...(password && { password }),
      })
      setUser(data.user)
      set('password')('')
      setMessage('Profile updated.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Screen
      title="Your profile"
      subtitle={fullName(user)}
      back
      footer={
        <>
          <Notice type="error" message={error} />
          <Notice type="success" message={message} />
          <Button title="Save changes" onPress={save} loading={saving} />
        </>
      }
    >
      {user.role !== 'admin' && <StreakCard />}
      <Input label="First name" value={form.firstName} onChangeText={set('firstName')} maxLength={25} />
      <Input label="Last name" value={form.lastName} onChangeText={set('lastName')} maxLength={25} />
      <Input label="Phone" value={form.phone} onChangeText={(text) => set('phone')(digitsOnly(text))} keyboardType="phone-pad" maxLength={12} />
      <Input label="Email" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
      <Input
        label="New password"
        hint="Leave empty to keep your current password"
        value={form.password}
        onChangeText={set('password')}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
      />
      <SectionTitle>Address</SectionTitle>
      <AddressFields address={form.address} onChange={set('address')} />
      <Button title="Contact support" icon="headset" variant="secondary" onPress={() => router.push('/support')} />
      <Button title="Log out" icon="log-out-outline" variant="secondary" onPress={() => logout()} />
    </Screen>
  )
}
