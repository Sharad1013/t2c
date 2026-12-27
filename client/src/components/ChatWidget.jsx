import { useEffect, useRef, useState } from 'react'
import { Send, Truck, X } from 'lucide-react'
import { askAssistant } from '../api/chat'
import { useAuth } from '../context/AuthContext'
import FormattedText from './FormattedText'

const SUGGESTIONS = {
  user: ['How many coins do I get for metal?', 'How do I schedule a pickup?', 'Where do I find my OTP?'],
  inspector: ['How much will I earn for a pickup?', 'How do I accept a pickup?', 'How do I confirm a pickup?'],
  admin: ['How do I approve an inspector?', 'How do I make a resale listing live?', 'How do users earn coins?'],
}

const BOT_NAME = 'Kabir'

function BotAvatar() {
  return (
    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-t2c-700 text-white" aria-hidden="true">
      <Truck className="h-4 w-4" />
    </div>
  )
}

// a bot row: avatar on the left, name above the bubble
function BotRow({ children }) {
  return (
    <div className="chat-message-in flex origin-bottom-left items-start gap-2">
      <BotAvatar />
      <div className="min-w-0 max-w-[85%]">
        <p className="mb-1 text-xs font-medium text-t2c-400">{BOT_NAME}</p>
        {children}
      </div>
    </div>
  )
}

function TypingBubble() {
  return (
    <BotRow>
      <div className="flex w-fit items-center gap-1 rounded-2xl rounded-tl-md bg-white/5 px-3.5 py-3">
        <span className="sr-only">{BOT_NAME} is typing</span>
        <span className="chat-dot" />
        <span className="chat-dot" />
        <span className="chat-dot" />
      </div>
    </BotRow>
  )
}

function ChatPanel({ role, isOpen, onClose }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const listRef = useRef(null)
  const inputRef = useRef(null)

  // ready to type as soon as the chat opens
  useEffect(() => {
    if (isOpen) inputRef.current?.focus({ preventScroll: true })
  }, [isOpen])

  // scroll to the start of the newest message, so long answers are read from the top
  useEffect(() => {
    const list = listRef.current
    const newest = list?.lastElementChild
    if (newest) list.scrollTo({ top: newest.offsetTop - list.offsetTop - 12, behavior: 'smooth' })
  }, [messages, loading])

  const send = async (text) => {
    const question = text.trim()
    if (question.length < 2 || loading) return

    setMessages((prev) => [...prev, { from: 'me', text: question }])
    setInput('')
    setLoading(true)

    try {
      const { answer, sources } = await askAssistant(question)
      setMessages((prev) => [...prev, { from: 'bot', text: answer, sources }])
    } catch (err) {
      setMessages((prev) => [...prev, { from: 'bot', text: err.message, isError: true }])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    send(input)
  }

  return (
    <div
      role="dialog"
      aria-label={BOT_NAME}
      className="flex h-[30rem] max-h-[calc(100vh-7rem)] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/50 sm:w-96"
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/50 px-4 py-3">
        <div className="flex items-center gap-3">
          <BotAvatar />
          <div>
            <h3 className="font-semibold text-white">{BOT_NAME}</h3>
            <p className="text-xs text-slate-400">AI answers from our help guide. It can make mistakes.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-sm text-slate-300">Hi, I'm {BOT_NAME}, T2C's AI assistant. What can I help you with?</p>
            {(SUGGESTIONS[role] || []).map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => send(question)}
                className="block w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-sm text-slate-200 transition-colors hover:border-t2c-500/50 hover:bg-t2c-500/10"
              >
                {question}
              </button>
            ))}
          </div>
        )}

        {messages.map((message, index) =>
          message.from === 'me' ? (
            <div key={index} className="chat-message-in flex origin-bottom-right justify-end">
              <p className="max-w-[85%] whitespace-pre-line break-words rounded-2xl rounded-br-md bg-t2c-700 px-3.5 py-2 text-sm text-white">
                {message.text}
              </p>
            </div>
          ) : (
            <BotRow key={index}>
              <div
                className={`w-fit max-w-full break-words rounded-2xl rounded-tl-md px-3.5 py-2 text-sm ${message.isError ? 'border border-red-500/30 bg-red-500/10 text-red-200' : 'bg-white/5 text-slate-200'
                  }`}
              >
                <FormattedText text={message.text} />
                {message.sources?.length > 0 && (
                  <p className="mt-3 border-t border-white/10 pt-2 text-xs text-slate-400">
                    From: {message.sources.join(', ')}
                  </p>
                )}
              </div>
            </BotRow>
          )
        )}

        {loading && <TypingBubble />}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-white/10 p-3">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder="Ask a question..."
          aria-label="Your question"
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-t2c-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || input.trim().length < 2}
          aria-label="Send"
          className="rounded-xl bg-t2c-700 px-3 text-white transition-colors hover:bg-t2c-600 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  )
}

export default function ChatWidget() {
  const { user, role } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const buttonRef = useRef(null)

  const close = () => {
    setIsOpen(false)
    buttonRef.current?.focus({ preventScroll: true })
  }

  if (!user) return null

  return (
    // the wrapper ignores clicks, so the page behind the closed chat stays usable
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3"
      onKeyDown={(e) => e.key === 'Escape' && isOpen && close()}
    >
      {/* hidden, not removed, so it can animate out and keep the conversation */}
      <div
        inert={!isOpen}
        className={`origin-bottom-right transition duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'pointer-events-auto translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-90 opacity-0'
          }`}
      >
        {/* a different account gets a fresh, empty chat */}
        <ChatPanel key={user._id} role={role} isOpen={isOpen} onClose={close} />
      </div>

      {/* shaped like a speech bubble, with the pickup truck inside */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (isOpen ? close() : setIsOpen(true))}
        aria-label={isOpen ? `Close ${BOT_NAME}` : `Open ${BOT_NAME}`}
        aria-expanded={isOpen}
        className="chat-launcher pointer-events-auto relative h-14 w-14 rounded-3xl rounded-br-md bg-t2c-600 text-white shadow-lg shadow-black/40 transition duration-200 hover:bg-t2c-500 active:scale-95"
      >
        <span
          className={`absolute inset-0 flex items-center justify-center transition duration-300 motion-reduce:transition-none ${isOpen ? 'translate-x-6 opacity-0' : 'translate-x-0 opacity-100'
            }`}
        >
          <Truck className="chat-truck h-7 w-7" />
        </span>
        <span
          className={`absolute inset-0 flex items-center justify-center transition duration-300 motion-reduce:transition-none ${isOpen ? 'rotate-0 opacity-100' : '-rotate-90 opacity-0'
            }`}
        >
          <X className="h-6 w-6" />
        </span>
      </button>
    </div>
  )
}
