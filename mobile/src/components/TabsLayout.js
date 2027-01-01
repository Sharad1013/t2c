import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs } from 'expo-router'
import { useEffect } from 'react'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors } from '../theme'

function TabIcon({ icon, color, focused }) {
  const lift = useSharedValue(focused ? 1 : 0)
  useEffect(() => {
    lift.set(withSpring(focused ? 1 : 0, { damping: 11, stiffness: 210 }))
  }, [focused, lift])
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -1.5 * lift.get() }, { scale: 1 + 0.14 * lift.get() }],
  }))
  return (
    <Animated.View style={style}>
      <Ionicons name={focused ? icon : `${icon}-outline`} size={23} color={color} />
    </Animated.View>
  )
}

// tabs: [{ name, title, icon, badge }]
export default function TabsLayout({ tabs }) {
  const insets = useSafeAreaInsets()
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingTop: 5,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      {tabs.map(({ name, title, icon, badge }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarBadge: badge || undefined,
            tabBarIcon: (props) => <TabIcon icon={icon} {...props} />,
          }}
        />
      ))}
    </Tabs>
  )
}
