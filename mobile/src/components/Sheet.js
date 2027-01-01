import { useEffect, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors } from '../theme'

// a panel that slides up from the bottom while the page behind it fades to dark
export default function Sheet({ open, onClose, title, children }) {
  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const [mounted, setMounted] = useState(false)
  const progress = useSharedValue(0)
  if (open && !mounted) setMounted(true)

  useEffect(() => {
    if (!mounted) return
    if (open) {
      progress.set(withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) }))
      return
    }
    progress.set(withTiming(0, { duration: 210, easing: Easing.in(Easing.cubic) }))
    const timer = setTimeout(() => setMounted(false), 220)
    return () => clearTimeout(timer)
  }, [open, mounted, progress])

  const backdrop = useAnimatedStyle(() => ({ opacity: progress.get() }))
  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - progress.get()) * height * 0.7 }] }))

  return (
    <Modal visible={mounted} transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdrop]} />
      <Pressable style={styles.space} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
      <Animated.View style={[styles.panel, { paddingBottom: 12 + insets.bottom }, panel]}>
        {!!title && <Text style={styles.title}>{title}</Text>}
        {children}
      </Animated.View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(0,0,0,0.6)' },
  space: { flex: 1 },
  panel: { maxHeight: '70%', backgroundColor: colors.surface, paddingTop: 18, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  title: { color: colors.text, fontSize: 18, fontWeight: '700', paddingHorizontal: 20, paddingBottom: 8 },
})
