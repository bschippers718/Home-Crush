"use client"

import { Heart } from "lucide-react"
import { useEffect, useState } from "react"

interface LikeAnimationProps {
  show: boolean
  onComplete: () => void
}

export function LikeAnimation({ show, onComplete }: LikeAnimationProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (show) {
      setIsVisible(true)
      const timer = setTimeout(() => {
        setIsVisible(false)
        onComplete()
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [show, onComplete])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
      <div className="animate-ping">
        <Heart className="h-16 w-16 text-red-500 fill-red-500" />
      </div>
    </div>
  )
}
