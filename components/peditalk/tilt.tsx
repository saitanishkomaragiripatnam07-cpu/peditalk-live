'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'

export function Tilt({
  className,
  children,
  max = 6,
}: {
  className?: string
  children: React.ReactNode
  max?: number
}) {
  const reduce = useReducedMotion()
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  return (
    <div className={cn('h-full', className)} style={{ perspective: 900 }}>
      <motion.div
        className="h-full"
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={SPRING}
        onPointerMove={(event) => {
          if (reduce || event.pointerType === 'touch') return
          const rect = event.currentTarget.getBoundingClientRect()
          const px = (event.clientX - rect.left) / rect.width
          const py = (event.clientY - rect.top) / rect.height
          setTilt({ x: (0.5 - py) * max, y: (px - 0.5) * max })
        }}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {children}
      </motion.div>
    </div>
  )
}
