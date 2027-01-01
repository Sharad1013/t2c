import { useIsFocused } from 'expo-router'
import { useEffect, useState } from 'react'

const FIRST = 3
const MORE = 10

// Same as the website: the latest 3 first, then 10 more each time.
// Leaving the screen goes back to 3.
export function useViewMore(items) {
  const [count, setCount] = useState(FIRST)
  const isFocused = useIsFocused()

  useEffect(() => {
    if (!isFocused) setCount(FIRST)
  }, [isFocused])

  return {
    shown: items.slice(0, count),
    remaining: Math.max(0, items.length - count),
    viewMore: () => setCount((prev) => prev + MORE),
  }
}
