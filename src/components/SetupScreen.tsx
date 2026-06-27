import { useState } from 'react'
import type { SetupFormData } from '../types'

interface Props {
  onStart: (data: SetupFormData) => void
}

const PLACEHOLDER_JD = `Example: "We are looking for a Senior Frontend Developer with 3+ years of React experience, strong TypeScript skills, and familiarity with REST APIs. Experience with testing frameworks and CI/CD pipelines is a plus."`

export function SetupScreen({ onStart }: Props) {
  const [name, setName] = useState('')
  const [experienceSummary, setExperienceSummary] = useState('')
  const [skills, setSkills] = useState('')
  const [jobDescription, setJobDescription] = useState('')

  const isValid =
    name.trim().length > 0 &&
    jobDescription.trim().length > 50

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid) return
    onStart({
      profile: { name: name.trim(), experienceSummary: experienceSummary.trim(), skills: skills.trim() },
      jobDescription: jobDescription.trim(),
    })
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-600 mb-5">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Interview Coach</h1>
          <p className="text-gray-400 mt-2 text-base">
            AI-powered mock interviews tailored to your target role
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-5">
            <h2 className="text-sm font-semibold text-violet-400 uppercase tracking-widest">
              About You
            </h2>

            <Field label="Your name" required>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Edoardo"
                className={inputClass}
                autoFocus
              />
            </Field>

            <Field label="Experience summary" hint="Optional — helps Claude ask relevant questions">
              <textarea
                value={experienceSummary}
                onChange={e => setExperienceSummary(e.target.value)}
                placeholder="e.g. 4 years as a full-stack developer, mostly Angular and .NET. Currently looking to move into React-heavy roles."
                rows={3}
                className={inputClass}
              />
            </Field>

            <Field label="Key skills" hint="Optional — comma-separated">
              <input
                type="text"
                value={skills}
                onChange={e => setSkills(e.target.value)}
                placeholder="e.g. React, TypeScript, C#, REST APIs, SQL"
                className={inputClass}
              />
            </Field>
          </div>

          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-5">
            <h2 className="text-sm font-semibold text-violet-400 uppercase tracking-widest">
              Job Description
            </h2>

            <Field label="Paste the job description" required hint="Minimum 50 characters">
              <textarea
                value={jobDescription}
                onChange={e => setJobDescription(e.target.value)}
                placeholder={PLACEHOLDER_JD}
                rows={7}
                className={inputClass}
              />
              {jobDescription.trim().length > 0 && jobDescription.trim().length < 50 && (
                <p className="text-amber-400 text-sm mt-1">
                  Add more detail — Claude needs context to ask good questions.
                </p>
              )}
            </Field>
          </div>

          <button
            type="submit"
            disabled={!isValid}
            className="w-full py-3.5 px-6 rounded-xl font-semibold text-base transition-all
              bg-violet-600 text-white hover:bg-violet-500 active:scale-[0.98]
              disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-violet-600"
          >
            Start Interview
          </button>

          <p className="text-center text-gray-500 text-sm">
            5 questions · Real-time AI responses · Scored feedback
          </p>
        </form>
      </div>
    </div>
  )
}

const inputClass =
  'w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-gray-100 ' +
  'placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 ' +
  'focus:border-transparent transition text-sm resize-none'

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string
  hint?: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-gray-300">
        {label}
        {required && <span className="text-violet-400 ml-1">*</span>}
        {hint && <span className="text-gray-500 font-normal ml-2 text-xs">{hint}</span>}
      </label>
      {children}
    </div>
  )
}
