'use client'

import { animate } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

export function AnimatedNumber({ value }: { value: number }) {
  const [text, setText] = useState(String(value))
  const from = useRef(value)

  useEffect(() => {
    const controls = animate(from.current, value, {
      type: 'spring',
      stiffness: 260,
      damping: 24,
      onUpdate: (latest) => {
        from.current = latest
        setText(String(Math.round(latest)))
      },
    })
    return () => controls.stop()
  }, [value])

  return <span className="tabular-nums">{text}</span>
}
