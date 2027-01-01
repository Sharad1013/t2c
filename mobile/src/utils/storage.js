import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

const TOKEN_KEY = 't2c_token'
const ROLE_KEY = 't2c_role'

// SecureStore is encrypted storage on the phone. It does not exist in a browser.
const store =
  Platform.OS === 'web'
    ? {
        get: async (key) => localStorage.getItem(key),
        set: async (key, value) => localStorage.setItem(key, value),
        remove: async (key) => localStorage.removeItem(key),
      }
    : {
        get: SecureStore.getItemAsync,
        set: SecureStore.setItemAsync,
        remove: SecureStore.deleteItemAsync,
      }

export async function loadSession() {
  const [token, role] = await Promise.all([store.get(TOKEN_KEY), store.get(ROLE_KEY)])
  return { token, role }
}

export async function saveSession(token, role) {
  await Promise.all([store.set(TOKEN_KEY, token), store.set(ROLE_KEY, role)])
}

export async function clearSession() {
  await Promise.all([store.remove(TOKEN_KEY), store.remove(ROLE_KEY)])
}
