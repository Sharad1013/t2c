import { colors } from '../theme'

export const WASTE_TYPES = [
  { id: 'plastic', label: 'Plastic', icon: '♻️', coins: 15 },
  { id: 'paper', label: 'Paper & Cardboard', icon: '📄', coins: 12 },
  { id: 'metal', label: 'Metal', icon: '🔩', coins: 20 },
  { id: 'glass', label: 'Glass', icon: '🫙', coins: 10 },
  { id: 'organic', label: 'Organic', icon: '🌿', coins: 8 },
  { id: 'mixed', label: 'Mixed Dry Waste', icon: '🗑️', coins: 10 },
]

export const PICKUP_STATUS = {
  pending: { label: 'Pending', color: colors.coin },
  assigned: { label: 'Inspector Assigned', color: colors.blue },
  picked_up: { label: 'Picked Up', color: colors.green },
  delivered: { label: 'Delivered', color: colors.green },
  cancelled: { label: 'Cancelled', color: colors.red },
}

export const INSPECTOR_STATUS = {
  pending: { label: 'Pending Review', color: colors.coin },
  under_review: { label: 'Under Review', color: colors.blue },
  approved: { label: 'Approved', color: colors.green },
  rejected: { label: 'Rejected', color: colors.red },
  suspended: { label: 'Suspended', color: colors.textMuted },
}

export const RESALE_STATUS = {
  pending_review: { label: 'Under Review', color: colors.coin },
  approved: { label: 'Approved', color: colors.blue },
  live: { label: 'Live in Store', color: colors.green },
  rejected: { label: 'Rejected', color: colors.red },
  sold: { label: 'Sold', color: colors.purple },
  expired: { label: 'Expired', color: colors.textMuted },
}

export const RESALE_TAGS = {
  sale: { label: 'For Sale', color: colors.green },
  rent: { label: 'For Rent', color: colors.blue },
}

export const TAG_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'sale', label: 'For Sale' },
  { id: 'rent', label: 'For Rent' },
]

export const RENT_UNITS = [
  { id: 'per_hour', label: 'Per hour' },
  { id: 'per_day', label: 'Per day' },
  { id: 'per_month', label: 'Per month' },
]

export const RESALE_CATEGORIES = ['electronics', 'furniture', 'clothing', 'appliances', 'books', 'toys', 'other']

export const VEHICLE_TYPES = [
  { id: 'bike', label: 'Bike / Scooter' },
  { id: 'cycle', label: 'Cycle' },
  { id: 'mini_van', label: 'Mini Van' },
  { id: 'auto', label: 'Auto Rickshaw' },
  { id: 'pickup_truck', label: 'Pickup Truck' },
]

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Chandigarh',
]
export const STATE_OPTIONS = INDIAN_STATES.map((state) => ({ id: state, label: state }))

export const SUPPORT_PHONE = '+91-8105801491'
export const SUPPORT_EMAIL = 'sharadsinha8789@gmail.com'

// the backend only allows cancelling in this window
export const CANCEL_WINDOW_MS = 10 * 1000
