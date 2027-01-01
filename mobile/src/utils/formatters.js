import { RENT_UNITS, VEHICLE_TYPES, WASTE_TYPES } from './constants'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function formatInr(amount) {
  const value = Number(amount)
  if (amount === null || amount === undefined || Number.isNaN(value)) return '—'
  const [whole, paise] = String(Math.round(value * 100) / 100).split('.')
  // Indian grouping: last 3 digits, then pairs (1,23,456)
  const grouped = whole.replace(/(\d)(?=(\d\d)+\d$)/g, '$1,')
  return `₹${grouped}${paise ? `.${paise.padEnd(2, '0')}` : ''}`
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  const hours = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${formatDate(date)}, ${hours % 12 || 12}:${minutes} ${hours < 12 ? 'am' : 'pm'}`
}

// the backend wants the calendar date the person chose, not that moment in UTC
export function toDateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`
}

export function titleCase(text) {
  if (!text) return ''
  return text.replace(/_/g, ' ').replace(/(^|\s)\S/g, (letter) => letter.toUpperCase())
}

export const fullName = (person) => titleCase(`${person?.firstName || ''} ${person?.lastName || ''}`.trim()) || '—'

export const wasteLabel = (id) => WASTE_TYPES.find((type) => type.id === id)?.label || titleCase(id)
export const vehicleLabel = (id) => VEHICLE_TYPES.find((type) => type.id === id)?.label || titleCase(id) || '—'

export const estimateCoins = (ids = []) =>
  ids.reduce((sum, id) => sum + (WASTE_TYPES.find((type) => type.id === id)?.coins ?? 10), 0)

export function formatAddress(address) {
  if (!address) return '—'
  const place = [address.street, address.city, address.state].filter(Boolean).join(', ')
  return address.pincode ? `${place} - ${address.pincode}` : place || '—'
}

export function formatListingPrice(listing) {
  if (listing?.price === null || listing?.price === undefined) return 'Price not set yet'
  const unit = listing.tag === 'rent' && RENT_UNITS.find((item) => item.id === listing.unit)
  return unit ? `${formatInr(listing.price)} ${unit.label.toLowerCase()}` : formatInr(listing.price)
}

// the same sum the backend does at purchase: 1 coin = ₹1, coin share rounded up
export function getPurchaseTotals(product, quantity) {
  const total = (product.discountedPrice ?? product.mrp) * quantity
  const coins = Math.ceil(total * ((product.maxCoinPercent ?? 0) / 100))
  return { total, coins, cash: Math.round((total - coins) * 100) / 100 }
}
