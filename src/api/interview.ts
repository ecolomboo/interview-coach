import type { Message, SetupFormData } from '../types'

export async function sendMessage(
  messages: Message[],
  setup: SetupFormData,
  onChunk: (chunk: string) => void,
): Promise<void> {
  const systemPrompt = buildSystemPrompt(setup)

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, systemPrompt }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(error.error ?? `HTTP ${response.status}`)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error('No response body')

  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const lines = decoder.decode(value).split('\n')
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const data = line.slice(6)
      if (data === '[DONE]') return
      try {
        const parsed: unknown = JSON.parse(data)
        if (
          parsed !== null &&
          typeof parsed === 'object' &&
          'text' in parsed &&
          typeof (parsed as { text: unknown }).text === 'string'
        ) {
          onChunk((parsed as { text: string }).text)
        }
      } catch {
        // malformed chunk — skip
      }
    }
  }
}

export async function getFeedback(
  messages: Message[],
  setup: SetupFormData,
): Promise<string> {
  const systemPrompt = buildFeedbackSystemPrompt(setup)

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, systemPrompt, stream: false }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(error.error ?? `HTTP ${response.status}`)
  }

  const data = await response.json() as { content: string }
  return data.content
}

function buildSystemPrompt(setup: SetupFormData): string {
  return `You are an experienced HR interviewer conducting a mock job interview.

Candidate profile:
- Name: ${setup.profile.name}
- Experience: ${setup.profile.experienceSummary}
- Skills: ${setup.profile.skills}

Job description:
${setup.jobDescription}

Your role:
- Ask one interview question at a time, tailored to this specific role and candidate
- Keep questions focused, realistic, and progressively deeper
- After the candidate answers, acknowledge briefly and ask the next question
- Ask exactly 5 questions total, then end with a short closing statement
- Keep a professional but friendly tone
- Do NOT reveal you are an AI or a simulation

Start by greeting the candidate by name and asking your first question.`
}

function buildFeedbackSystemPrompt(setup: SetupFormData): string {
  return `You are an interview coach reviewing a completed mock interview.

Candidate: ${setup.profile.name}
Role applied for: (see job description below)
Job description: ${setup.jobDescription}

Review the interview transcript and return a JSON object with this exact structure:
{
  "overall": <number 1-10>,
  "strengths": [<string>, <string>, <string>],
  "improvements": [<string>, <string>, <string>],
  "betterAnswers": [
    { "question": <interviewer question>, "suggested": <improved answer> }
  ]
}

Include 1-3 items in betterAnswers for the weakest responses only. Return ONLY valid JSON, no markdown, no commentary.`
}
