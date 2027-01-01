export const colors = {
  bg: '#020617',
  surface: '#0f172a',
  raised: '#1e293b',
  border: 'rgba(255,255,255,0.12)',
  text: '#f8fafc',
  textSoft: '#cbd5e1',
  textMuted: '#94a3b8',
  green: '#4ade80',
  greenButton: '#15803d',
  coin: '#fbbf24',
  orange: '#fb923c',
  blue: '#60a5fa',
  red: '#f87171',
  redButton: '#b91c1c',
  purple: '#c084fc',
}

// a see-through version of a colour, for badges and tinted cards
export const tint = (hex, alpha = 0.14) => {
  const value = parseInt(hex.slice(1), 16)
  return `rgba(${value >> 16},${(value >> 8) & 255},${value & 255},${alpha})`
}
