import { useState, useEffect, useCallback } from 'react'
import { REALITY_CHECKS } from '@/constants/realityChecks'

const ROTATION_INTERVAL_MS = 12_000

export function useRealityCheck() {
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * REALITY_CHECKS.length)
  )
  const [visible, setVisible] = useState(true)

  const rotate = useCallback(() => {
    setVisible(false)
    setTimeout(() => {
      setIndex(prev => {
        let next = Math.floor(Math.random() * REALITY_CHECKS.length)
        // avoid repeating the same prompt
        while (next === prev && REALITY_CHECKS.length > 1) {
          next = Math.floor(Math.random() * REALITY_CHECKS.length)
        }
        return next
      })
      setVisible(true)
    }, 400)
  }, [])

  useEffect(() => {
    const id = setInterval(rotate, ROTATION_INTERVAL_MS)
    return () => clearInterval(id)
  }, [rotate])

  return { prompt: REALITY_CHECKS[index], visible, rotate }
}
