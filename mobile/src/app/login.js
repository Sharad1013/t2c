import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { Button, Input, Notice, Screen } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { checkEmail, firstProblem } from '../utils/validation'

export default function Login() {
  const router = useRouter()
  const { message } = useLocalSearchParams()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    const problem = firstProblem(checkEmail(email), !password && 'Enter your password.')
    if (problem) return setError(problem)

    setError('')
    setLoading(true)
    try {
      await login(email.trim(), password) // the app then opens the right home screen by itself
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <Screen title="Log in" subtitle="Households, inspectors and admins" back>
      <Notice type="success" message={error ? '' : message} />
      <Notice type="error" message={error} />
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
      />
      <Input
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <Button title="Log in" onPress={submit} loading={loading} />
      <Button title="Create an account" variant="secondary" onPress={() => router.replace('/register')} />
      <Button title="Contact support" icon="headset" variant="secondary" onPress={() => router.push('/support')} />
    </Screen>
  )
}
