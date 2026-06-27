export type AppScreen = 'setup' | 'interview' | 'feedback'

export interface UserProfile {
  name: string
  experienceSummary: string
  skills: string
}

export interface SetupFormData {
  profile: UserProfile
  jobDescription: string
}

export interface Message {
  role: 'user' | 'assistant'
  content: string
}

export interface FeedbackScore {
  overall: number
  strengths: string[]
  improvements: string[]
  betterAnswers: Array<{ question: string; suggested: string }>
}
