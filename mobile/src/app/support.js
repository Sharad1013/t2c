import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { Linking, Text, View } from 'react-native'
import { Card, Notice, Screen, styles as ui } from '../components/ui'
import { colors } from '../theme'
import { SUPPORT_EMAIL, SUPPORT_PHONE } from '../utils/constants'

const CONTACTS = [
  { icon: 'call', label: 'Call support', value: SUPPORT_PHONE, url: `tel:${SUPPORT_PHONE.replace(/-/g, '')}` },
  { icon: 'mail', label: 'Email support', value: SUPPORT_EMAIL, url: `mailto:${SUPPORT_EMAIL}?subject=Trash2Cash%20Support%20Request` },
]

export default function Support() {
  const [error, setError] = useState('')
  return (
    <Screen title="Support" subtitle="We're here to help" back>
      <Notice type="error" message={error} />
      {CONTACTS.map((contact) => (
        <Card
          key={contact.label}
          label={`${contact.label}, ${contact.value}`}
          onPress={() =>
            Linking.openURL(contact.url).catch(() => setError(`This phone can't open that. Contact us at ${contact.value}.`))
          }
        >
          <View style={ui.row}>
            <Ionicons name={contact.icon} size={24} color={colors.green} />
            <View style={ui.flex}>
              <Text style={ui.muted}>{contact.label}</Text>
              <Text style={ui.title}>{contact.value}</Text>
            </View>
          </View>
        </Card>
      ))}
    </Screen>
  )
}
