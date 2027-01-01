import Constants from 'expo-constants'
import { Platform } from 'react-native'

const BACKEND_PORT = 3000

// On a phone "localhost" means the phone itself. Expo already knows the Mac's
// address on the Wi-Fi (it loads the app from there), and the backend runs on the same Mac.
function getDevHost() {
  if (Platform.OS === 'web') return window.location.hostname
  return Constants.expoConfig?.hostUri?.split(':')[0] || 'localhost'
}

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || `http://${getDevHost()}:${BACKEND_PORT}/api/v1`
