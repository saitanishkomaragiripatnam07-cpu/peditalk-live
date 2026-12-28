'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { formspreeReady, submitDigest } from '@/lib/digest'
import { useProfile } from '@/lib/session'

export function Newsletter() {
  const profile = useProfile()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (!profile) return
    setName((current) => current || profile.name)
    setEmail((current) => current || profile.email)
  }, [profile])

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanEmail = email.trim()
    if (cleanName.length < 2) {
      setError('Add your name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Use a real email address.')
      return
    }
    setPending(true)
    setError(null)
    const result = await submitDigest(cleanName, cleanEmail)
    setPending(false)
    setDone(result.ok ? cleanName.split(' ')[0] : 'saved')
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl items-center gap-8 rounded-[2rem] border border-border bg-card px-6 py-8 shadow-xl shadow-foreground/5 sm:px-10 sm:py-10 lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-coral">One note a week</p>
        <h2 className="text-balance text-4xl font-extrabold tracking-tight">Weekly Pediatric Digest</h2>
        <p className="max-w-md text-pretty text-base leading-relaxed text-muted-foreground">
          A short note for parents, teens, and pre-meds. No walls of text.
        </p>
      </div>
      {done ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-start gap-2 rounded-3xl bg-primary/10 p-6"
        >
          <span className="flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Check className="size-5" aria-hidden="true" />
          </span>
          <p className="text-xl font-extrabold">{done === 'saved' ? 'Saved on this device.' : `You're on the list, ${done}.`}</p>
          <p className="text-sm text-muted-foreground">
            {formspreeReady() && done !== 'saved'
              ? 'Watch for one email a week.'
              : 'Saved here. Email delivery starts when the Formspree id is connected.'}
          </p>
        </motion.div>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              className="h-12 rounded-2xl border-2 border-border bg-background px-4 text-base font-medium outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              className="h-12 rounded-2xl border-2 border-border bg-background px-4 text-base font-medium outline-none focus:border-primary"
            />
          </label>
          {error ? (
            <p role="alert" className="text-sm font-semibold text-coral">
              {error}
            </p>
          ) : null}
          <motion.button
            type="submit"
            disabled={pending}
            whileTap={{ scale: 0.96 }}
            className="h-12 rounded-full bg-foreground font-semibold text-background disabled:opacity-60"
          >
            {pending ? 'Saving…' : 'Get the digest'}
          </motion.button>
        </form>
      )}
    </div>
  )
}
