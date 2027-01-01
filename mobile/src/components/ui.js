import Ionicons from '@expo/vector-icons/Ionicons'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, tint } from '../theme'
import { Appear, CountUp, softChange, Touchable } from './motion'
import Sheet from './Sheet'

export function IconButton({ icon, label, onPress, color = colors.textSoft, badge = 0 }) {
  return (
    <Touchable
      onPress={onPress}
      scale={0.9}
      accessibilityRole="button"
      accessibilityLabel={badge ? `${label}, ${badge} new` : label}
      hitSlop={4}
      style={styles.iconButton}
    >
      <Ionicons name={icon} size={21} color={color} />
      {badge > 0 && (
        <View style={styles.badgeDot}>
          <Text style={styles.badgeDotText}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      )}
    </Touchable>
  )
}

export function Header({ title, subtitle, back = false, right }) {
  const router = useRouter()
  return (
    <View style={styles.header}>
      {back && (
        <IconButton
          icon="chevron-back"
          label="Go back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
      )}
      <View style={styles.flex}>
        <Text style={styles.headerTitle} accessibilityRole="header" numberOfLines={2}>
          {title}
        </Text>
        {!!subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  )
}

// The frame of every screen. Pass `list` (FlatList props) for long lists, or children for a normal page.
export function Screen({ title, subtitle, back, right, children, list, refreshing = false, onRefresh, footer }) {
  const insets = useSafeAreaInsets()
  const refreshControl = onRefresh && (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={colors.green}
      colors={[colors.greenButton]}
    />
  )
  const padding = { paddingBottom: 28 + (back && !footer ? insets.bottom : 0) }

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top }]}>
      <Header title={title} subtitle={subtitle} back={back} right={right} />
      {list ? (
        <FlatList
          contentContainerStyle={[styles.content, padding]}
          keyExtractor={(item) => item._id}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          {...list}
          renderItem={(row) =>
            // only the first rows are animated, so fast scrolling stays calm
            row.index < 8 ? <Appear index={row.index}>{list.renderItem(row)}</Appear> : list.renderItem(row)
          }
        />
      ) : (
        <ScrollView
          contentContainerStyle={padding}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
        >
          {/* a screen opened with "back" already slides in, so its content does not move again */}
          {back ? <View style={styles.content}>{children}</View> : <Appear style={styles.content}>{children}</Appear>}
        </ScrollView>
      )}
      {!!footer && <View style={[styles.footer, { paddingBottom: 12 + insets.bottom }]}>{footer}</View>}
    </KeyboardAvoidingView>
  )
}

export function Card({ children, style, onPress, label }) {
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>
  return (
    <Touchable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={[styles.card, style]}>
      {children}
    </Touchable>
  )
}

const BUTTONS = {
  primary: { backgroundColor: colors.greenButton, borderColor: colors.greenButton, color: '#fff' },
  secondary: { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: colors.border, color: colors.text },
  danger: { backgroundColor: colors.redButton, borderColor: colors.redButton, color: '#fff' },
}

export function Button({ title, onPress, variant = 'primary', icon, loading = false, disabled = false, style }) {
  const { color, ...box } = BUTTONS[variant]
  const inactive = disabled || loading
  return (
    <Touchable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={[styles.button, box, softChange, { opacity: inactive ? 0.5 : 1 }, style]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        icon && <Ionicons name={icon} size={18} color={color} />
      )}
      <Text style={[styles.buttonText, { color }]}>{title}</Text>
    </Touchable>
  )
}

// goes under a list that is only partly shown
export function ViewMore({ remaining, onPress }) {
  if (!remaining) return null
  return <Button title={`View more (${remaining} remaining)`} icon="chevron-down" variant="secondary" onPress={onPress} />
}

export function Field({ label, hint, children }) {
  return (
    <View style={styles.field}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      {children}
      {!!hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  )
}

export function Input({ label, hint, style, secureTextEntry, ...props }) {
  const [hidden, setHidden] = useState(true)
  return (
    <Field label={label} hint={hint}>
      <View>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor="#64748b"
          style={[styles.input, props.multiline && styles.multiline, secureTextEntry && styles.withIcon, style]}
          secureTextEntry={secureTextEntry && hidden}
          {...props}
        />
        {secureTextEntry && (
          <Pressable
            onPress={() => setHidden(!hidden)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            style={styles.inputIcon}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
    </Field>
  )
}

export function Select({ label, value, options, onChange, placeholder = 'Select' }) {
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.id === value)

  return (
    <Field label={label}>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label || placeholder}: ${selected?.label || 'not selected'}`}
        style={({ pressed }) => [styles.input, styles.select, pressed && styles.pressed]}
      >
        <Text style={[styles.selectText, !selected && { color: '#64748b' }]} numberOfLines={1}>
          {selected?.label || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>

      <Sheet open={open} onClose={() => setOpen(false)} title={label || placeholder}>
          <FlatList
            data={options}
            keyExtractor={(option) => option.id}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: item.id === value }}
                onPress={() => {
                  setOpen(false)
                  onChange(item.id)
                }}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}
              >
                <Text style={[styles.optionText, item.id === value && { color: colors.green }]}>{item.label}</Text>
                {item.id === value && <Ionicons name="checkmark" size={20} color={colors.green} />}
              </Pressable>
            )}
          />
      </Sheet>
    </Field>
  )
}

// a row of choices where one is active
export function Chips({ options, value, onChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.chipScroll}
      contentContainerStyle={styles.chipRow}
    >
      {options.map((option) => {
        const active = option.id === value
        return (
          <Touchable
            key={option.id}
            scale={0.94}
            onPress={() => onChange(option.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[styles.chip, active && styles.chipActive, softChange]}
          >
            <Animated.Text style={[styles.chipText, active && styles.chipTextActive, softChange]}>{option.label}</Animated.Text>
          </Touchable>
        )
      })}
    </ScrollView>
  )
}

export function Badge({ label, color = colors.textMuted }) {
  return (
    <View style={[styles.badge, { backgroundColor: tint(color), borderColor: tint(color, 0.35) }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  )
}

const NOTICES = {
  error: { color: colors.red, icon: 'alert-circle' },
  success: { color: colors.green, icon: 'checkmark-circle' },
  info: { color: colors.blue, icon: 'information-circle' },
  warning: { color: colors.coin, icon: 'warning' },
}

export function Notice({ type = 'info', message, onClose, children }) {
  if (!message && !children) return null
  const { color, icon } = NOTICES[type]
  return (
    <Appear
      accessibilityLiveRegion="polite"
      style={[styles.notice, { backgroundColor: tint(color, 0.1), borderColor: tint(color, 0.35) }]}
    >
      <Ionicons name={icon} size={20} color={color} />
      <View style={styles.flex}>
        {!!message && <Text style={styles.noticeText}>{message}</Text>}
        {children}
      </View>
      {onClose && (
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Dismiss message">
          <Ionicons name="close" size={18} color={colors.textMuted} />
        </Pressable>
      )}
    </Appear>
  )
}

export function Loading({ label = 'Loading…' }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.green} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  )
}

export function Empty({ icon, title, message, action }) {
  return (
    <Appear style={styles.center}>
      <Ionicons name={icon} size={42} color="#475569" />
      <Text style={styles.emptyTitle}>{title}</Text>
      {!!message && <Text style={[styles.muted, styles.centerText]}>{message}</Text>}
      {action}
    </Appear>
  )
}

// a number in `value` counts up when the card appears
export function StatCard({ icon, label, value, unit = '', format, note, color = colors.green }) {
  return (
    <View style={[styles.card, styles.stat, { borderColor: tint(color, 0.3), backgroundColor: tint(color, 0.08) }]}>
      <View style={styles.rowBetween}>
        <Text style={styles.statLabel}>{label}</Text>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      {typeof value === 'number' ? (
        <CountUp value={value} format={format || ((number) => `${number}${unit}`)} style={styles.statValue} numberOfLines={1} />
      ) : (
        <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
      )}
      {!!note && <Text style={styles.hint}>{note}</Text>}
    </View>
  )
}

export function InfoRow({ label, value, strong = false }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={[styles.infoValue, strong && styles.infoStrong]}>{value}</Text>
    </View>
  )
}

export const SectionTitle = ({ children }) => (
  <Text style={styles.sectionTitle} accessibilityRole="header">
    {children}
  </Text>
)

// swipeable photos, each as wide as the space available
export function Gallery({ images = [], height = 280 }) {
  const [width, setWidth] = useState(0)
  const [page, setPage] = useState(0)
  if (!images.length) {
    return (
      <View style={[styles.gallery, styles.center, { height }]}>
        <Ionicons name="image-outline" size={48} color="#475569" />
      </View>
    )
  }
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={(event) => width && setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
        style={styles.gallery}
      >
        {images.map((uri, index) => (
          <Image
            key={uri}
            source={{ uri }}
            contentFit="contain"
            transition={250}
            style={{ width, height }}
            accessibilityLabel={`Photo ${index + 1} of ${images.length}`}
          />
        ))}
      </ScrollView>
      {images.length > 1 && (
        <View style={styles.dots}>
          {images.map((uri, index) => (
            <Animated.View key={uri} style={[styles.dot, index === page && styles.dotActive, softChange]} />
          ))}
        </View>
      )}
    </View>
  )
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 16, paddingTop: 8, gap: 14, width: '100%', maxWidth: 720, alignSelf: 'center' },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  headerTitle: { color: colors.text, fontSize: 24, fontWeight: '700' },
  headerSubtitle: { color: colors.textMuted, fontSize: 14, marginTop: 2 },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  badgeDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc2626',
  },
  badgeDotText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  pressed: { opacity: 0.7 },
  button: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
  field: { gap: 6 },
  label: { color: colors.textSoft, fontSize: 14, fontWeight: '500' },
  hint: { color: colors.textMuted, fontSize: 13 },
  input: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.05)',
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  withIcon: { paddingRight: 48 },
  inputIcon: { position: 'absolute', right: 0, top: 0, width: 48, height: 50, alignItems: 'center', justifyContent: 'center' },
  select: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  selectText: { color: colors.text, fontSize: 16, flex: 1 },
  option: { minHeight: 50, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionText: { color: colors.text, fontSize: 16 },
  chipScroll: { flexGrow: 0 },
  chipRow: { gap: 8 },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: tint(colors.green, 0),
  },
  chipActive: { backgroundColor: tint(colors.green, 0.16), borderColor: tint(colors.green, 0.5) },
  chipText: { color: colors.textMuted, fontSize: 14, fontWeight: '500' },
  chipTextActive: { color: colors.green },
  badge: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  notice: { flexDirection: 'row', gap: 10, borderWidth: 1, borderRadius: 14, padding: 13 },
  noticeText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  center: { alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 48, paddingHorizontal: 20 },
  centerText: { textAlign: 'center' },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '600', textAlign: 'center' },
  stat: { flexGrow: 1, flexBasis: '45%', gap: 4, padding: 14 },
  statLabel: { color: colors.textSoft, fontSize: 13, flex: 1 },
  statValue: { color: colors.text, fontSize: 24, fontWeight: '700' },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  infoValue: { color: colors.text, fontSize: 14, flexShrink: 1, textAlign: 'right' },
  infoStrong: { fontSize: 18, fontWeight: '700' },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: 6 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  body: { color: colors.textSoft, fontSize: 15, lineHeight: 22 },
  muted: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  gallery: { borderRadius: 18, backgroundColor: colors.surface },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#475569' },
  dotActive: { backgroundColor: colors.green, width: 18 },
})
