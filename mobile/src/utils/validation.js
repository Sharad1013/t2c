const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const digitsOnly = (text) => text.replace(/\D/g, '')

// Each check returns a message when something is wrong, or an empty string.
export const checkEmail = (email) => (EMAIL.test(email.trim()) ? '' : 'Enter a valid email address.')
export const checkPhone = (phone) =>
  /^\d{10,12}$/.test(phone) ? '' : 'Enter a valid phone number (10 to 12 digits).'
export const checkPassword = (password) =>
  password.length >= 6 ? '' : 'Use a password with at least 6 characters.'

export function checkAddress(address) {
  if (!address.street.trim() || !address.city.trim() || !address.state) return 'Fill in your full address.'
  return /^\d{6}$/.test(address.pincode) ? '' : 'Pincode must be 6 digits.'
}

export const firstProblem = (...messages) => messages.find(Boolean) || ''
