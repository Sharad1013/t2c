import { useRef, useState } from 'react'
import { FlatList, KeyboardAvoidingView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { askAssistant } from '../api/chat'
import FormattedText from '../components/FormattedText'
import { Appear, Dots } from '../components/motion'
import { Card, Header, IconButton, styles as ui } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { colors, tint } from '../theme'

const SUGGESTIONS = {
  user: ['How many coins do I get for metal?', 'How do I schedule a pickup?', 'Where do I find my OTP?'],
  inspector: ['How much will I earn for a pickup?', 'How do I accept a pickup?', 'How do I confirm a pickup?'],
  admin: ['How do I approve an inspector?', 'How do I make a resale listing live?', 'How do users earn coins?'],
}

export default function Assistant() {
  const insets = useSafeAreaInsets()
  const { role } = useAuth()
  const [messages, setMessages] = useState([]) // newest first, because the list is inverted
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const nextId = useRef(1)

  const add = (message) => setMessages((prev) => [{ id: String(nextId.current++), ...message }, ...prev])

  const send = async (text) => {
    const question = text.trim()
    if (question.length < 2 || loading) return
    add({ mine: true, text: question })
    setInput('')
    setLoading(true)
    try {
      const { answer, sources } = await askAssistant(question)
      add({ text: answer, sources })
    } catch (err) {
      add({ text: err.message, isError: true })
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={[ui.screen, { paddingTop: insets.top }]}>
      <Header title="Kabir" subtitle="AI answers from our help guide. It can make mistakes." back />

      {messages.length === 0 ? (
        <View style={[ui.content, ui.flex]}>
          <Text style={ui.body}>Hi, I'm Kabir, T2C's AI assistant. What can I help you with?</Text>
          {SUGGESTIONS[role]?.map((question, index) => (
            <Appear key={question} index={index + 1}>
              <Card onPress={() => send(question)} label={question}>
                <Text style={ui.body}>{question}</Text>
              </Card>
            </Appear>
          ))}
        </View>
      ) : (
        <FlatList
          inverted
          style={ui.flex}
          data={messages}
          keyExtractor={(message) => message.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            loading && (
              <Appear
                style={[styles.bubble, styles.theirs, styles.typing]}
                accessible
                accessibilityLabel="Kabir is typing"
              >
                <Dots />
              </Appear>
            )
          }
          renderItem={({ item }) => (
            <Appear
              style={[styles.bubble, item.mine ? styles.mine : styles.theirs, item.isError && styles.error]}
            >
              {item.mine ? <Text style={styles.mineText}>{item.text}</Text> : <FormattedText text={item.text} />}
              {item.sources?.length > 0 && <Text style={ui.hint}>From: {item.sources.join(', ')}</Text>}
            </Appear>
          )}
        />
      )}

      <View style={[styles.composer, { paddingBottom: 12 + insets.bottom }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask a question"
          placeholderTextColor="#64748b"
          accessibilityLabel="Your question"
          maxLength={500}
          multiline
          style={[ui.input, styles.input]}
        />
        <IconButton
          icon="send"
          label="Send question"
          color={input.trim().length < 2 || loading ? '#475569' : colors.green}
          onPress={() => send(input)}
        />
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
  typing: { marginBottom: 12 },
  bubble: { maxWidth: '88%', borderRadius: 18, padding: 13, gap: 8 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.greenButton, borderBottomRightRadius: 5 },
  mineText: { color: '#fff', fontSize: 15, lineHeight: 22 },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.raised, borderBottomLeftRadius: 5 },
  error: { backgroundColor: tint(colors.red, 0.15) },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: { flex: 1, maxHeight: 120 },
})
