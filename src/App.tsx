import { useState } from 'react'
import type { AppScreen, Message, SetupFormData } from './types'
import { SetupScreen } from './components/SetupScreen'
import { InterviewScreen } from './components/InterviewScreen'
import { FeedbackScreen } from './components/FeedbackScreen'

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('setup')
  const [setup, setSetup] = useState<SetupFormData | null>(null)
  const [interviewMessages, setInterviewMessages] = useState<Message[]>([])

  function handleStart(data: SetupFormData) {
    setSetup(data)
    setScreen('interview')
  }

  function handleComplete(messages: Message[]) {
    setInterviewMessages(messages)
    setScreen('feedback')
  }

  function handleRestart() {
    setSetup(null)
    setInterviewMessages([])
    setScreen('setup')
  }

  if (screen === 'interview' && setup) {
    return <InterviewScreen setup={setup} onComplete={handleComplete} />
  }

  if (screen === 'feedback' && setup) {
    return (
      <FeedbackScreen
        messages={interviewMessages}
        setup={setup}
        onRestart={handleRestart}
      />
    )
  }

  return <SetupScreen onStart={handleStart} />
}
