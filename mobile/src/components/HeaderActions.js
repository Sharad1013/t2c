import { useRouter } from 'expo-router'
import { useAuth } from '../context/AuthContext'
import { StreakPill } from './Streak'
import { IconButton, styles as ui } from './ui'
import { View } from 'react-native'
import { colors } from '../theme'

// the streak, Kabir and the profile, reachable from every main screen
export default function HeaderActions() {
  const router = useRouter()
  const { role } = useAuth()
  return (
    <View style={ui.row}>
      {role === 'user' && <StreakPill />}
      <IconButton
        icon="chatbubble-ellipses-outline"
        label="Ask Kabir, the AI assistant"
        color={colors.green}
        onPress={() => router.push('/assistant')}
      />
      {role !== 'inspector' && (
        <IconButton icon="person-outline" label="Your profile" onPress={() => router.push('/profile')} />
      )}
    </View>
  )
}
