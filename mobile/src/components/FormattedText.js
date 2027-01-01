import { StyleSheet, Text, View } from 'react-native'
import { styles as ui } from './ui'

// Kabir answers with **bold** words and one step per line
export default function FormattedText({ text }) {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)
  return (
    <View style={styles.lines}>
      {lines.map((line, index) => (
        <Text key={index} style={ui.body} selectable>
          {line
            .replace(/^[-*]\s+/, '• ')
            .split(/\*\*(.+?)\*\*/g)
            .map((part, partIndex) =>
              partIndex % 2 ? (
                <Text key={partIndex} style={styles.bold}>
                  {part}
                </Text>
              ) : (
                part
              )
            )}
        </Text>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({ lines: { gap: 8 }, bold: { color: '#fff', fontWeight: '700' } })
