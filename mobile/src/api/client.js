import axios from 'axios'
import { Platform } from 'react-native'
import { API_URL } from './config'

// AI photo checks and answers take longer than normal requests
export const SLOW_TIMEOUT = 120 * 1000

let authToken = null
let onSessionExpired = () => {}

export const setAuthToken = (token) => {
  authToken = token
}
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler
}

const api = axios.create({ baseURL: API_URL, timeout: 20 * 1000, adapter: 'xhr' })

api.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // reading data is safe to repeat, so a short Wi-Fi drop is retried once without showing an error
    const { config } = error
    if (!error.response && config?.method === 'get' && !config.retried) {
      return api.request({ ...config, retried: true, timeout: 10 * 1000 })
    }

    const body = error.response?.data
    let message = body?.message || body?.error

    if (!error.response) {
      message =
        error.code === 'ECONNABORTED'
          ? 'The server took too long to respond. Please try again.'
          : "Can't reach the Trash2Cash server. Check your internet connection and try again."
    }

    const failure = new Error(message || 'Something went wrong. Please try again.')
    failure.isNetworkError = !error.response
    failure.verdict = body?.verdict

    // the backend sends this text when the 1-day login has run out
    if (body?.message === 'Invalid or expired token' && authToken) onSessionExpired()

    return Promise.reject(failure)
  }
)

// Builds the multipart body the backend expects.
// fields: { key: value | [values] }, files: [{ field, image }]
export async function toFormData(fields, files = []) {
  const form = new FormData()

  Object.entries(fields).forEach(([key, value]) => {
    const values = Array.isArray(value) ? value : [value]
    values.forEach((item) => {
      if (item !== undefined && item !== null && item !== '') form.append(key, String(item))
    })
  })

  for (const { field, image } of files) {
    if (Platform.OS === 'web') {
      const blob = await (await fetch(image.uri)).blob()
      form.append(field, blob, image.name)
    } else {
      form.append(field, { uri: image.uri, name: image.name, type: image.type })
    }
  }
  return form
}

export async function sendForm(method, url, fields, files) {
  const { data } = await api.request({
    method,
    url,
    data: await toFormData(fields, files),
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: SLOW_TIMEOUT,
  })
  return data
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const CHECK_EVERY = 3 * 1000
const KEEP_CHECKING_FOR = 30 * 1000

// For slow uploads. The backend can finish the work while its reply is late or lost on the way.
// So `isSaved` also asks the backend whether the work is done, and an error is shown only when it is not.
export async function sendAndConfirm(send, isSaved) {
  let result, failure, failedAt
  const request = send().then(
    (data) => {
      result = data
    },
    (err) => {
      failure = err
      failedAt = Date.now()
    }
  )

  while (true) {
    await (failure ? wait(CHECK_EVERY) : Promise.race([request, wait(CHECK_EVERY)]))
    if (result) return result
    if (failure && !failure.isNetworkError) throw failure // the backend answered with a clear "no"
    if (await isSaved().catch(() => false)) return result || {}
    if (failure && Date.now() - failedAt > KEEP_CHECKING_FOR) {
      throw new Error("We couldn't confirm this went through. Check your connection and your list before trying again.")
    }
  }
}

export default api
