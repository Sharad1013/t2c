import Ionicons from '@expo/vector-icons/Ionicons'
import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { colors, tint } from '../theme'

// All shared animations live here. They run outside the JavaScript thread, so they stay smooth
// while data loads, and Reanimated turns them off when the phone is set to reduce motion.

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)
const smooth = Easing.out(Easing.cubic)

// style for colours and sizes that should change softly
export const softChange = {
  transitionProperty: ['backgroundColor', 'borderColor', 'color', 'width', 'opacity'],
  transitionDuration: 220,
}

// anything that can be pressed: it shrinks a little under the finger
export function Touchable({ style, scale = 0.97, onPressIn, onPressOut, ...props }) {
  const pressed = useSharedValue(0)
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: 1 - (1 - scale) * pressed.get() }] }))
  return (
    <AnimatedPressable
      onPressIn={(event) => {
        pressed.set(withTiming(1, { duration: 90 }))
        onPressIn?.(event)
      }}
      onPressOut={(event) => {
        pressed.set(withSpring(0, { damping: 14, stiffness: 260 }))
        onPressOut?.(event)
      }}
      style={[style, animated]}
      {...props}
    />
  )
}

// Content rises into place; items with a higher index follow a moment later. With `pop` it grows instead.
// Reanimated's own `entering` is avoided inside tabs: it can break the layout when a tab is shown again.
export function Appear({ index = 0, pop = false, delay = 0, style, children, ...props }) {
  const shown = useSharedValue(0)
  useEffect(() => {
    const wait = delay + Math.min(index, 7) * 55
    shown.set(withDelay(wait, pop ? withSpring(1, { damping: 13, stiffness: 190 }) : withTiming(1, { duration: 380, easing: smooth })))
    // only when it first appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const animated = useAnimatedStyle(() => ({
    opacity: Math.min(1, shown.get()),
    transform: pop ? [{ scale: shown.get() }] : [{ translateY: 18 * (1 - shown.get()) }],
  }))
  return (
    <Animated.View style={[style, animated]} {...props}>
      {children}
    </Animated.View>
  )
}

// a number that counts up to its new value
export function CountUp({ value, format = String, ...props }) {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(reduced ? value : 0)
  const current = useRef(shown)

  useEffect(() => {
    const from = current.current
    const started = Date.now()
    let frame
    const step = () => {
      const progress = reduced ? 1 : Math.min(1, (Date.now() - started) / 700)
      const next = from + (value - from) * (1 - (1 - progress) ** 3)
      current.current = progress === 1 ? value : next
      setShown(current.current)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, reduced])

  return <Text {...props}>{format(Number.isInteger(value) ? Math.round(shown) : Math.round(shown * 10) / 10)}</Text>
}

// grey shapes in place of cards that are still loading
export function Skeleton({ count = 3 }) {
  const glow = useSharedValue(0.45)
  useEffect(() => {
    glow.set(withRepeat(withTiming(1, { duration: 750, easing: Easing.inOut(Easing.quad) }), -1, true))
  }, [glow])
  const pulse = useAnimatedStyle(() => ({ opacity: glow.get() }))
  return (
    <Appear accessible accessibilityLabel="Loading">
      <Animated.View style={[styles.skeletons, pulse]}>
        {Array.from({ length: count }, (_, index) => (
          <View key={index} style={styles.skeleton}>
            <View style={styles.skeletonPhoto} />
            <View style={styles.skeletonText}>
              <View style={[styles.line, { width: '45%' }]} />
              <View style={[styles.line, { width: '85%' }]} />
              <View style={[styles.line, { width: '60%' }]} />
            </View>
          </View>
        ))}
      </Animated.View>
    </Appear>
  )
}

// the green tick on success screens
export function SuccessMark({ size = 84 }) {
  const ring = useSharedValue(0)
  useEffect(() => {
    ring.set(withDelay(180, withTiming(1, { duration: 800, easing: smooth })))
  }, [ring])
  const ripple = useAnimatedStyle(() => ({ opacity: 0.5 * (1 - ring.get()), transform: [{ scale: 0.7 + ring.get() * 1.3 }] }))
  return (
    <View style={styles.middle}>
      <Animated.View
        style={[styles.ripple, { width: size, height: size, borderRadius: size / 2 }, ripple]}
      />
      <Appear pop>
        <Ionicons name="checkmark-circle" size={size} color={colors.green} />
      </Appear>
    </View>
  )
}

// a flickering flame; grey and still when there is no streak
export function Flame({ size = 22, active = true }) {
  const flicker = useSharedValue(0)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!active || reduced) return flicker.set(0)
    const step = (to, duration) => withTiming(to, { duration, easing: Easing.inOut(Easing.quad) })
    flicker.set(withRepeat(withSequence(step(1, 420), step(-0.5, 340), step(0.6, 300), step(0, 380)), -1))
  }, [active, reduced, flicker])

  const outer = useAnimatedStyle(() => ({
    transform: [{ rotate: `${flicker.get() * 3}deg` }, { scaleY: 1 + flicker.get() * 0.07 }],
  }))
  const inner = useAnimatedStyle(() => ({
    opacity: 0.85 + flicker.get() * 0.15,
    transform: [{ scale: 1 - flicker.get() * 0.12 }],
  }))
  return (
    <View style={[styles.middle, { width: size, height: size }]}>
      <Animated.View style={outer}>
        <Ionicons name="flame" size={size} color={active ? colors.orange : '#475569'} />
      </Animated.View>
      {active && (
        <Animated.View style={[styles.core, { bottom: size * 0.08 }, inner]}>
          <Ionicons name="flame" size={size * 0.48} color="#fde68a" />
        </Animated.View>
      )}
    </View>
  )
}

function Dot({ index }) {
  const lift = useSharedValue(0)
  useEffect(() => {
    lift.set(withDelay(index * 140, withRepeat(withTiming(1, { duration: 420, easing: Easing.inOut(Easing.quad) }), -1, true)))
  }, [index, lift])
  const style = useAnimatedStyle(() => ({ opacity: 0.35 + lift.get() * 0.65, transform: [{ translateY: -4 * lift.get() }] }))
  return <Animated.View style={[styles.dot, style]} />
}

export const Dots = () => (
  <View style={styles.dots}>
    {[0, 1, 2].map((index) => (
      <Dot key={index} index={index} />
    ))}
  </View>
)

const styles = StyleSheet.create({
  skeletons: { gap: 14 },
  skeleton: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  skeletonPhoto: { width: 64, height: 64, borderRadius: 14, backgroundColor: colors.raised },
  skeletonText: { flex: 1, justifyContent: 'center', gap: 10 },
  line: { height: 11, borderRadius: 6, backgroundColor: colors.raised },
  middle: { alignItems: 'center', justifyContent: 'center' },
  ripple: { position: 'absolute', backgroundColor: tint(colors.green, 0.6) },
  core: { position: 'absolute' },
  dots: { flexDirection: 'row', gap: 5, paddingVertical: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.green },
})
