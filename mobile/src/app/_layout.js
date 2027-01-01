import Ionicons from '@expo/vector-icons/Ionicons'
import { useFonts } from 'expo-font'
import { DarkTheme, Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useCallback, useState } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import LaunchScreen from '../components/LaunchScreen'
import { Button, Loading } from '../components/ui'
import { AuthProvider, useAuth } from '../context/AuthContext'
import { NotificationsProvider } from '../context/NotificationsContext'
import { colors } from '../theme'

SplashScreen.preventAutoHideAsync()

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.bg, card: colors.surface } }

const FADE = { animation: 'fade' } // for the home screens, which replace each other on login and logout

function Navigation() {
  const { role, starting, startError, restore, logout } = useAuth()

  if (starting) {
    return (
      <View style={styles.center}>
        <Loading label="Opening Trash2Cash…" />
      </View>
    )
  }

  if (startError) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>You are offline</Text>
        <Text style={styles.text}>{startError}</Text>
        <Button title="Try again" icon="refresh" onPress={restore} />
        <Button title="Log out" variant="secondary" onPress={() => logout()} />
      </View>
    )
  }

  // Each group of screens only exists for the role that may use it.
  // On login or logout the open screen disappears, and the app moves to the right home.
  const home = role || 'index' // the home screens are named after the roles
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: Platform.OS === 'android' ? 'slide_from_right' : 'default',
      }}
    >
      <Stack.Protected guard={role === 'user'} redirectTo={home}>
        <Stack.Screen name="user" options={FADE} />
        <Stack.Screen name="resale/new" />
      </Stack.Protected>

      <Stack.Protected guard={role === 'inspector'} redirectTo={home}>
        <Stack.Screen name="inspector" options={FADE} />
        <Stack.Screen name="pickup-check" />
      </Stack.Protected>

      <Stack.Protected guard={role === 'admin'} redirectTo={home}>
        <Stack.Screen name="admin" options={FADE} />
        <Stack.Screen name="product-form" />
        <Stack.Screen name="review-listing" />
      </Stack.Protected>

      <Stack.Protected guard={!role} redirectTo={home}>
        <Stack.Screen name="index" options={FADE} />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="register-inspector" />
      </Stack.Protected>

      <Stack.Protected guard={role === 'user' || role === 'admin'} redirectTo={home}>
        <Stack.Screen name="profile" />
      </Stack.Protected>

      <Stack.Protected guard={!!role} redirectTo={home}>
        <Stack.Screen name="assistant" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="product/[id]" />
        <Stack.Screen name="resale/[id]" />
      </Stack.Protected>

      <Stack.Screen name="support" />
    </Stack>
  )
}

// the launch animation stays on top until the login check is done, then fades into the app
function App() {
  const { starting } = useAuth()
  const [revealed, setRevealed] = useState(false)
  const [launched, setLaunched] = useState(false)
  const reveal = useCallback(() => setRevealed(true), [])
  const finish = useCallback(() => setLaunched(true), [])

  return (
    <View style={styles.app}>
      {revealed && <Navigation />}
      {!launched && <LaunchScreen ready={!starting} onReveal={reveal} onDone={finish} />}
    </View>
  )
}

export default function RootLayout() {
  // icons are loaded first, so none of them pop in late
  const [iconsReady, iconsError] = useFonts(Ionicons.font)
  if (!iconsReady && !iconsError) return null

  return (
    <SafeAreaProvider>
      <ThemeProvider value={theme}>
        <AuthProvider>
          <NotificationsProvider>
            <StatusBar style="light" />
            <App />
          </NotificationsProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, justifyContent: 'center', gap: 14, padding: 24, backgroundColor: colors.bg },
  title: { color: colors.text, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center' },
})
