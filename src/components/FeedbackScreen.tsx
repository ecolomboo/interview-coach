import { useEffect, useState } from 'react'
import type { FeedbackScore, Message, SetupFormData } from '../types'
import { getFeedback } from '../api/interview'

interface Props {
  messages: Message[]
  setup: SetupFormData
  onRestart: () => void
}

export function FeedbackScreen({ messages, setup, onRestart }: Props) {
  const [feedback, setFeedback] = useState<FeedbackScore | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void loadFeedback()
  }, [])

  async function loadFeedback() {
    try {
      const raw = await getFeedback(messages, setup)
      const parsed = JSON.parse(raw) as FeedbackScore
      setFeedback(parsed)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load feedback')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-400">Analysing your interview…</p>
        </div>
      </div>
    )
  }

  if (error || !feedback) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="bg-red-950 border border-red-800 rounded-2xl p-6 max-w-md text-center space-y-4">
          <p className="text-red-300">{error ?? 'Unknown error'}</p>
          <button onClick={onRestart} className={btnClass}>
            Start Over
          </button>
        </div>
      </div>
    )
  }

  const scoreColor =
    feedback.overall >= 8
      ? 'text-emerald-400'
      : feedback.overall >= 5
        ? 'text-amber-400'
        : 'text-red-400'

  const scoreRing =
    feedback.overall >= 8
      ? 'border-emerald-500'
      : feedback.overall >= 5
        ? 'border-amber-500'
        : 'border-red-500'

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <p className="text-violet-400 text-sm font-semibold uppercase tracking-widest">Interview Complete</p>
          <h1 className="text-3xl font-bold text-white">Your Feedback</h1>
          <p className="text-gray-400">
            {setup.profile.name} · {setup.jobDescription.slice(0, 60)}…
          </p>
        </div>

        {/* Score */}
        <div className="flex justify-center">
          <div className={`w-32 h-32 rounded-full border-4 ${scoreRing} flex flex-col items-center justify-center`}>
            <span className={`text-4xl font-bold ${scoreColor}`}>{feedback.overall}</span>
            <span className="text-gray-500 text-xs">/10</span>
          </div>
        </div>

        {/* Strengths */}
        <Section title="Strengths" icon="✓" color="emerald">
          <ul className="space-y-2">
            {feedback.strengths.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-300">
                <span className="text-emerald-400 mt-0.5 shrink-0">✓</span>
                {s}
              </li>
            ))}
          </ul>
        </Section>

        {/* Improvements */}
        <Section title="Areas to improve" icon="△" color="amber">
          <ul className="space-y-2">
            {feedback.improvements.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-300">
                <span className="text-amber-400 mt-0.5 shrink-0">△</span>
                {s}
              </li>
            ))}
          </ul>
        </Section>

        {/* Better answers */}
        {feedback.betterAnswers.length > 0 && (
          <Section title="Suggested better answers" icon="★" color="violet">
            <div className="space-y-4">
              {feedback.betterAnswers.map((item, i) => (
                <div key={i} className="space-y-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    Question {i + 1}
                  </p>
                  <p className="text-sm text-gray-300 italic">"{item.question}"</p>
                  <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                    <p className="text-sm text-gray-200 leading-relaxed">{item.suggested}</p>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button onClick={onRestart} className={`${btnClass} flex-1`}>
            Practice Again
          </button>
          <button
            onClick={() => window.print()}
            className="flex-1 py-3 px-6 rounded-xl font-semibold text-sm border border-gray-700
              text-gray-300 hover:bg-gray-800 transition-colors"
          >
            Print / Save
          </button>
        </div>
      </div>
    </div>
  )
}

function Section({
  title,
  children,
  color,
}: {
  title: string
  icon: string
  color: 'emerald' | 'amber' | 'violet'
  children: React.ReactNode
}) {
  const headerColor = {
    emerald: 'text-emerald-400',
    amber: 'text-amber-400',
    violet: 'text-violet-400',
  }[color]

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-4">
      <h2 className={`text-sm font-semibold uppercase tracking-widest ${headerColor}`}>{title}</h2>
      {children}
    </div>
  )
}

const btnClass =
  'py-3 px-6 rounded-xl font-semibold text-sm bg-violet-600 text-white ' +
  'hover:bg-violet-500 active:scale-[0.98] transition-all'
