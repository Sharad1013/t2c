import { useEffect, useState } from 'react'

// the button text during a long AI check, so the wait never looks frozen
export function useWaitLabel(waiting, idle, steps) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (!waiting) return
    const timer = setInterval(() => setStep((prev) => prev + 1), 5000)
    return () => {
      clearInterval(timer)
      setStep(0)
    }
  }, [waiting])
  return waiting ? steps[Math.min(step, steps.length - 1)] : idle
}
