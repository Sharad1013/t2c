import { Image } from 'expo-image'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInLeft,
  FadeInRight,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated'
import { colors, tint } from '../theme'
import { WASTE_TYPES } from '../utils/constants'
import { Dots } from './motion'

// The story in two seconds: waste flies into the T2C leaf, and coins come out.
const LOGO = 112
const COINS = 10
const STORY_TIME = 2100

const toPoint = (index, count, distance, offset = 0) => {
  const angle = ((index + offset) / count) * Math.PI * 2
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance }
}

function Waste({ icon, index }) {
  const progress = useSharedValue(0)
  const { x, y } = toPoint(index, WASTE_TYPES.length, 165, 0.5)
  useEffect(() => {
    progress.set(withDelay(120 + index * 75, withTiming(1, { duration: 620, easing: Easing.in(Easing.cubic) })))
  }, [index, progress])
  const style = useAnimatedStyle(() => {
    const left = 1 - progress.get()
    return {
      opacity: progress.get() === 0 ? 0 : Math.min(1, left * 3),
      transform: [{ translateX: x * left }, { translateY: y * left }, { rotate: `${left * 140}deg` }, { scale: 0.35 + left * 0.75 }],
    }
  })
  return <Animated.Text style={[styles.particle, styles.waste, style]}>{icon}</Animated.Text>
}

function Coin({ index }) {
  const progress = useSharedValue(0)
  const { x, y } = toPoint(index, COINS, index % 2 ? 150 : 112)
  useEffect(() => {
    progress.set(withDelay(1000, withTiming(1, { duration: 850, easing: Easing.out(Easing.cubic) })))
  }, [progress])
  const style = useAnimatedStyle(() => {
    const moved = progress.get()
    return {
      opacity: moved === 0 ? 0 : Math.min(1, (1 - moved) * 2.2),
      transform: [{ translateX: x * moved }, { translateY: y * moved + 26 * moved * moved }, { scale: 0.4 + moved * 0.6 }],
    }
  })
  return (
    <Animated.View style={[styles.particle, styles.coin, style]}>
      <Text style={styles.coinText}>₹</Text>
    </Animated.View>
  )
}

function Ripple({ delay }) {
  const progress = useSharedValue(0)
  useEffect(() => {
    progress.set(withDelay(delay, withTiming(1, { duration: 1000, easing: Easing.out(Easing.quad) })))
  }, [delay, progress])
  const style = useAnimatedStyle(() => ({
    opacity: progress.get() === 0 ? 0 : 0.45 * (1 - progress.get()),
    transform: [{ scale: 0.8 + progress.get() * 2.2 }],
  }))
  return <Animated.View style={[styles.particle, styles.ripple, style]} />
}

// ready: the app behind is loaded. onReveal: show the app now. onDone: this screen has faded away.
export default function LaunchScreen({ ready, onReveal, onDone }) {
  const reduced = useReducedMotion()
  const [told, setTold] = useState(false)
  const logo = useSharedValue(1) // starts exactly like the phone's own splash screen
  const cover = useSharedValue(1)

  useEffect(() => {
    // the leaf swells as the waste arrives, then springs back when the coins leave
    logo.set(
      withSequence(
        withTiming(0.86, { duration: 260 }),
        withTiming(1.12, { duration: 700, easing: Easing.inOut(Easing.quad) }),
        withSpring(1, { damping: 8, stiffness: 170 })
      )
    )
    const timer = setTimeout(() => setTold(true), reduced ? 500 : STORY_TIME)
    return () => clearTimeout(timer)
  }, [logo, reduced])

  const leaving = told && ready
  useEffect(() => {
    if (!leaving) return
    onReveal()
    cover.set(withDelay(60, withTiming(0, { duration: 420, easing: Easing.inOut(Easing.cubic) })))
    // a timer, because an animation can be paused when the app goes to the background
    const timer = setTimeout(onDone, 520)
    return () => clearTimeout(timer)
  }, [leaving, cover, onReveal, onDone])

  const coverStyle = useAnimatedStyle(() => ({
    opacity: cover.get(),
    transform: [{ scale: 1 + (1 - cover.get()) * 0.12 }],
  }))
  const logoStyle = useAnimatedStyle(() => ({ transform: [{ scale: logo.get() }] }))

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.screen, coverStyle]}
      onLayout={() => SplashScreen.hide()}
      pointerEvents={leaving ? 'none' : 'auto'}
      accessibilityLabel="Trash2Cash is opening"
    >
      <View style={styles.stage}>
        {!reduced && (
          <>
            <Ripple delay={950} />
            <Ripple delay={1150} />
            {Array.from({ length: COINS }, (_, index) => (
              <Coin key={index} index={index} />
            ))}
            {WASTE_TYPES.map((type, index) => (
              <Waste key={type.id} icon={type.icon} index={index} />
            ))}
          </>
        )}
        <Animated.View style={logoStyle}>
          <Image source={require('../../assets/splash-icon.png')} style={styles.logo} />
        </Animated.View>
      </View>

      <View style={styles.words}>
        <View style={styles.brandRow}>
          <Animated.Text entering={FadeInLeft.delay(950).duration(420)} style={styles.brand}>
            Trash
          </Animated.Text>
          <Animated.Text entering={ZoomIn.delay(1180).springify().damping(9).stiffness(190)} style={[styles.brand, styles.two]}>
            2
          </Animated.Text>
          <Animated.Text entering={FadeInRight.delay(950).duration(420)} style={styles.brand}>
            Cash
          </Animated.Text>
        </View>
        <Animated.Text entering={FadeInDown.delay(1350).duration(400)} style={styles.tagline}>
          Your waste still has value.
        </Animated.Text>
        <View style={styles.waiting}>
          {told && !ready && (
            <Animated.View entering={FadeIn.duration(300)}>
              <Dots />
            </Animated.View>
          )}
        </View>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.bg },
  // the logo stays in the exact middle, where the phone's own splash screen shows it
  stage: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' },
  logo: { width: LOGO, height: LOGO },
  particle: { position: 'absolute' },
  waste: { fontSize: 32 },
  coin: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coin,
    borderWidth: 2,
    borderColor: '#d97706',
  },
  coinText: { color: '#78350f', fontSize: 14, fontWeight: '800' },
  ripple: { width: LOGO, height: LOGO, borderRadius: LOGO / 2, backgroundColor: tint(colors.green, 0.55) },
  words: { position: 'absolute', top: '50%', left: 0, right: 0, marginTop: LOGO / 2 + 34, alignItems: 'center', gap: 6 },
  brandRow: { flexDirection: 'row' },
  brand: { color: colors.text, fontSize: 38, fontWeight: '800' },
  two: { color: colors.green },
  tagline: { color: colors.textSoft, fontSize: 16 },
  waiting: { height: 40, marginTop: 14 },
})
