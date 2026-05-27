'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Triggers a CSS class "visible" on the ref element when it enters the viewport.
 * Animates only once (unobserves after first intersection).
 */
export function useScrollAnimation(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(entry.target)
        }
      },
      { threshold }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])

  return { ref, isVisible }
}

/** Watches multiple child elements and marks them visible on scroll. */
export function useStaggerAnimation(count: number, threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null)
  const [visibleCount, setVisibleCount] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let i = 0
          const interval = setInterval(() => {
            setVisibleCount((prev) => {
              if (prev >= count) { clearInterval(interval); return prev }
              return prev + 1
            })
            i++
            if (i >= count) clearInterval(interval)
          }, 120)
          observer.unobserve(entry.target)
        }
      },
      { threshold }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [count, threshold])

  return { ref, visibleCount }
}
