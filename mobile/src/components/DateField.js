import Ionicons from '@expo/vector-icons/Ionicons'
import DateTimePicker from '@react-native-community/datetimepicker'
import { useState } from 'react'
import { Platform, Pressable, Text } from 'react-native'
import { colors } from '../theme'
import { formatDate, toDateString } from '../utils/formatters'
import { Button, Field, Input, styles as ui } from './ui'

// value is a Date or null
export default function DateField({ label, value, onChange, minimumDate, maximumDate, initialDate }) {
  const [open, setOpen] = useState(false)

  if (Platform.OS === 'web') {
    return (
      <Input
        label={label}
        placeholder="YYYY-MM-DD"
        defaultValue={value ? toDateString(value) : ''}
        onChangeText={(text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && onChange(new Date(`${text}T00:00:00`))}
      />
    )
  }

  return (
    <Field label={label}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatDate(value) : 'not set'}`}
        style={({ pressed }) => [ui.input, ui.select, pressed && ui.pressed]}
      >
        <Text style={[ui.selectText, !value && { color: '#64748b' }]}>{value ? formatDate(value) : 'Choose a date'}</Text>
        <Ionicons name="calendar-outline" size={18} color={colors.textMuted} />
      </Pressable>
      {open && (
        <DateTimePicker
          value={value || initialDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          themeVariant="dark"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onValueChange={(_event, date) => {
            if (Platform.OS === 'android') setOpen(false)
            onChange(date)
          }}
          onDismiss={() => setOpen(false)}
        />
      )}
      {open && Platform.OS === 'ios' && <Button title="Done" variant="secondary" onPress={() => {
        if (!value) onChange(initialDate || new Date())
        setOpen(false)
      }} />}
    </Field>
  )
}
