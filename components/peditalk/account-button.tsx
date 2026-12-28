'use client'

import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LogOut, UserRound } from 'lucide-react'
import { SignInModal } from './sign-in-modal'
import { SPRING } from '@/lib/motion'
import { useQuiz, useWellness } from '@/lib/progress'
import { initials, roleLabel, signOut, useProfile } from '@/lib/session'
import { cn } from '@/lib/utils'

export function AccountButton({ alwaysShowLabel = false }: { alwaysShowLabel?: boolean } = {}) {
  const profile = useProfile()
  const wellness = useWellness()
  const quiz = useQuiz()
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!menu) return
    const onClick = () => setMenu(false)
    window.addEventListener('click', onClick)
    return () => window.removeEventListener('click', onClick)
  }, [menu])

  if (!profile) {
    return (
      <>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          whileHover={{ scale: 1.03 }}
          onClick={() => setOpen(true)}
          aria-label="Sign In / Save Progress"
          className="flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card px-3 text-sm font-semibold transition-colors hover:border-primary/40 sm:px-4"
        >
          <UserRound className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span className={cn(alwaysShowLabel ? 'inline' : 'hidden sm:inline')}>Sign In / Save Progress</span>
        </motion.button>
        <SignInModal open={open} onClose={close} />
      </>
    )
  }

  const first = profile.name.split(' ')[0]

  return (
    <div className="relative">
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={(event) => {
          event.stopPropagation()
          setMenu((value) => !value)
        }}
        className="flex h-10 items-center gap-2 rounded-full bg-secondary pl-1 pr-3"
        aria-expanded={menu}
        aria-label={`${profile.name}, ${roleLabel(profile.role)}`}
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {initials(profile.name)}
        </span>
        <span className={cn('max-w-24 truncate text-sm font-semibold', alwaysShowLabel ? 'inline' : 'hidden sm:inline')}>
          {first}
        </span>
      </motion.button>
      <AnimatePresence>
        {menu ? (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={SPRING}
            onClick={(event) => event.stopPropagation()}
            className="absolute right-0 top-12 z-50 w-60 rounded-3xl border border-border bg-card p-3 shadow-xl shadow-foreground/10"
          >
            <p className="px-2 text-sm font-bold">{profile.name}</p>
            <p className="px-2 text-xs text-muted-foreground">
              {roleLabel(profile.role)} · {profile.cloud ? 'Google (cloud session)' : profile.provider === 'google' ? 'Google · this device' : 'Email · this device'}
            </p>
            <p className="mx-2 mt-2 rounded-xl bg-secondary/70 px-2.5 py-2 text-[10.5px] font-semibold leading-snug text-muted-foreground">
              {profile.cloud
                ? 'Signed in with Google. Local passes, profiles, notes, and pinned questions were merged without overwriting existing records.'
                : 'Device-only profile — data stays in this browser and does not sync to the cloud.'}
            </p>
            <p className="mt-3 rounded-2xl bg-secondary px-3 py-2 text-sm font-semibold">
              {wellness.streak > 0 ? `${wellness.streak}-day streak` : 'No streak yet'}
              <span className="text-muted-foreground"> · </span>
              {quiz.xp} XP
            </p>
            <button
              type="button"
              onClick={() => {
                signOut()
                setMenu(false)
              }}
              className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
