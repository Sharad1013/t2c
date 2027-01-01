import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Appear } from '../components/motion'
import { Button, Notice } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { colors, tint } from '../theme'

const POINTS = [
  { icon: 'home', title: 'Request a doorstep pickup', text: 'Photograph your waste and an inspector collects it.' },
  { icon: 'cash', title: 'Earn TrashCoins', text: 'Coins are added when your pickup is confirmed.' },
  { icon: 'bag-handle', title: 'Spend, resell or rent', text: 'Use coins in the EcoStore and list items you no longer need.' },
]

export default function Welcome() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { notice, setNotice } = useAuth()

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}
    >
      <Appear style={styles.logo}>
        <Ionicons name="leaf" size={36} color="#fff" />
      </Appear>
      <Appear index={1} style={styles.intro}>
        <Text style={styles.brand}>
          Trash<Text style={{ color: colors.green }}>2</Text>Cash
        </Text>
        <Text style={styles.tagline}>Your waste still has value.</Text>
      </Appear>

      <Notice type="info" message={notice} onClose={() => setNotice('')} />

      <View style={styles.points}>
        {POINTS.map((point, index) => (
          <Appear key={point.title} index={index + 2} style={styles.point}>
            <View style={styles.pointIcon}>
              <Ionicons name={point.icon} size={20} color={colors.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.pointTitle}>{point.title}</Text>
              <Text style={styles.pointText}>{point.text}</Text>
            </View>
          </Appear>
        ))}
      </View>

      <Appear index={5} style={styles.actions}>
        <Button title="Create an account" onPress={() => router.push('/register')} />
        <Button title="Log in" variant="secondary" onPress={() => router.push('/login')} />
        <Button title="Become an inspector" icon="bicycle" variant="secondary" onPress={() => router.push('/register-inspector')} />
      </Appear>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1, paddingHorizontal: 24, gap: 26, width: '100%', maxWidth: 520, alignSelf: 'center' },
  logo: { width: 68, height: 68, borderRadius: 20, backgroundColor: colors.greenButton, alignItems: 'center', justifyContent: 'center' },
  intro: { gap: 6 },
  brand: { color: colors.text, fontSize: 38, fontWeight: '800' },
  tagline: { color: colors.textSoft, fontSize: 18 },
  points: { gap: 18 },
  point: { flexDirection: 'row', gap: 14 },
  pointIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: tint(colors.green) },
  pointTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  pointText: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 2 },
  actions: { gap: 12, marginTop: 'auto' },
})
