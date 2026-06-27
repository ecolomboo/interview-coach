import { useState, useRef, useEffect } from 'react'
import type { Message, SetupFormData } from '../types'
import { sendMessage } from '../api/interview'

interface Props {
  setup: SetupFormData
  onComplete: (messages: Message[]) => void
}

const TOTAL_QUESTIONS = 5

export function InterviewScreen({ setup, onComplete }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const [questionCount, setQuestionCount] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const hasStarted = useRef(false)

  useEffect(() => {
    if (!hasStarted.current) {
      hasStarted.current = true
      startInterview()
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingText])

  async function startInterview() {
    setIsLoading(true)
    setStreamingText('')
    let accumulated = ''

    try {
      await sendMessage([], setup, chunk => {
        accumulated += chunk
        setStreamingText(accumulated)
      })

      setMessages([{ role: 'assistant', content: accumulated }])
      setQuestionCount(1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start interview')
    } finally {
      setIsLoading(false)
      setStreamingText('')
    }
  }

  async function handleSend() {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return

    const userMessage: Message = { role: 'user', content: trimmed }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInput('')
    setIsLoading(true)
    setStreamingText('')
    setError(null)

    let accumulated = ''

    try {
      await sendMessage(updatedMessages, setup, chunk => {
        accumulated += chunk
        setStreamingText(accumulated)
      })

      const assistantMessage: Message = { role: 'assistant', content: accumulated }
      const finalMessages = [...updatedMessages, assistantMessage]
      setMessages(finalMessages)

      const newCount = questionCount + 1
      setQuestionCount(newCount)

      if (newCount > TOTAL_QUESTIONS) {
        setTimeout(() => onComplete(finalMessages), 1500)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setMessages(updatedMessages) // restore without failed assistant msg
    } finally {
      setIsLoading(false)
      setStreamingText('')
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const progress = Math.min((questionCount / TOTAL_QUESTIONS) * 100, 100)
  const isComplete = questionCount > TOTAL_QUESTIONS

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Top bar */}
      <header className="border-b border-gray-800 bg-gray-900 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-white leading-none">Interview Coach</p>
            <p className="text-xs text-gray-400 mt-0.5">Mock Interview — {setup.profile.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">
            {Math.min(questionCount, TOTAL_QUESTIONS)}/{TOTAL_QUESTIONS}
          </span>
          <div className="w-24 h-1.5 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-violet-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 max-w-3xl w-full mx-auto">
        {messages.map((msg, i) => (
          <ChatBubble key={i} role={msg.role} content={msg.content} name={setup.profile.name} />
        ))}

        {streamingText && (
          <ChatBubble role="assistant" content={streamingText} streaming name={setup.profile.name} />
        )}

        {isLoading && !streamingText && (
          <div className="flex items-center gap-2 text-gray-400">
            <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center shrink-0">
              <span className="text-sm">🤖</span>
            </div>
            <div className="flex gap-1 items-center h-8">
              {[0, 1, 2].map(i => (
                <span
                  key={i}
                  className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-950 border border-red-800 rounded-lg px-4 py-3 text-red-300 text-sm">
            {error}
          </div>
        )}

        {isComplete && !isLoading && (
          <div className="text-center py-4">
            <p className="text-gray-400 text-sm">Generating your feedback report…</p>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-800 bg-gray-900 px-4 py-4">
        <div className="max-w-3xl mx-auto flex gap-3 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading || isComplete}
            placeholder={isComplete ? 'Interview complete…' : 'Type your answer… (Enter to send, Shift+Enter for new line)'}
            rows={1}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-gray-100
              placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500
              focus:border-transparent transition text-sm resize-none max-h-36 overflow-y-auto
              disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ height: 'auto' }}
            onInput={e => {
              const el = e.currentTarget
              el.style.height = 'auto'
              el.style.height = `${el.scrollHeight}px`
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading || isComplete}
            className="shrink-0 w-11 h-11 rounded-xl bg-violet-600 text-white flex items-center justify-center
              hover:bg-violet-500 active:scale-95 transition-all
              disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-violet-600"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="text-center text-xs text-gray-600 mt-2">
          Shift+Enter for new line · Enter to send
        </p>
      </div>
    </div>
  )
}

function ChatBubble({
  role,
  content,
  streaming,
  name,
}: {
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
  name: string
}) {
  const isUser = role === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-semibold
          ${isUser ? 'bg-violet-600 text-white' : 'bg-gray-800 text-gray-300'}`}
      >
        {isUser ? name[0]?.toUpperCase() ?? 'U' : '🤖'}
      </div>

      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap
          ${isUser
            ? 'bg-violet-600 text-white rounded-tr-sm'
            : 'bg-gray-800 text-gray-100 rounded-tl-sm'
          }`}
      >
        {content}
        {streaming && (
          <span className="inline-block w-0.5 h-4 bg-violet-400 ml-0.5 animate-pulse align-middle" />
        )}
      </div>
    </div>
  )
}
