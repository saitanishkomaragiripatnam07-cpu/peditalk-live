'use client'

import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Cloud, ShieldCheck, Smartphone, X } from 'lucide-react'
import { Modal } from './modal'
import { SPRING } from '@/lib/motion'
import {
  continueWithEmail,
  continueWithGoogle,
  isCloudAuthConfigured,
  startGoogleOAuth,
  type Role,
} from '@/lib/session'
import { cn } from '@/lib/utils'

const roles: { id: Role; label: string }[] = [
  { id: 'teen', label: 'Teen' },
  { id: 'parent', label: 'Parent' },
  { id: 'premed', label: 'Pre-Med' },
]

function GoogleGlyph() {
  return (
    <span className="flex size-7 items-center justify-center rounded-full bg-background text-sm font-extrabold text-foreground">
      G
    </span>
  )
}

export function SignInModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const close = useCallback(() => onClose(), [onClose])
  const cloud = isCloudAuthConfigured()
  const [path, setPath] = useState<'choose' | 'google' | 'email'>('choose')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('teen')
  const [error, setError] = useState<string | null>(null)
  const [redirecting, setRedirecting] = useState(false)

  const reset = () => {
    setPath('choose')
    setName('')
    setEmail('')
    setRole('teen')
    setError(null)
    setRedirecting(false)
  }

  const googleAction = () => {
    setError(null)
    if (cloud) {
      setRedirecting(true)
      const problem = startGoogleOAuth(role)
      if (problem) {
        setRedirecting(false)
        setError(problem)
      }
      return
    }
    // Demo/local mode: never pretend the Google flow synced to the cloud.
    setPath('google')
  }

  const submit = () => {
    const result = path === 'google' ? continueWithGoogle({ name, email, role }) : continueWithEmail({ name, email, role })
    if (result) {
      setError(result)
      return
    }
    reset()
    close()
  }

  return (
    <Modal
      open={open}
      labelledBy="sign-in-title"
      onClose={() => {
        reset()
        close()
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-coral">Optional</p>
          <h2 id="sign-in-title" className="text-2xl font-extrabold tracking-tight">
            Sign in / save progress
          </h2>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            reset()
            close()
          }}
          className="flex size-9 items-center justify-center rounded-full bg-secondary"
          aria-label="Close sign in"
        >
          <X className="size-4" aria-hidden="true" />
        </motion.button>
      </div>
      <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">
        Guest Mode is the default. Every tool works without an account, and local data stays on this device. Signing in is
        optional.
      </p>

      <div
        className={cn(
          'mt-3 flex items-start gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold leading-snug ring-1',
          cloud ? 'bg-primary/8 text-primary ring-primary/25' : 'bg-secondary/60 text-foreground ring-border',
        )}
      >
        {cloud ? (
          <Cloud className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        ) : (
          <Smartphone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        )}
        <span>
          {cloud
            ? 'Google sign-in is connected. After you sign in, local passes, family profiles, visit notes, and pinned questions merge safely — existing records are never overwritten.'
            : 'Cloud sign-in is not configured in this demo. You can continue with a device-only profile. It stays in this browser and does not sync to the cloud.'}
        </span>
      </div>

      <fieldset className="mt-5 flex flex-col gap-2">
        <legend className="text-xs font-bold">I am a…</legend>
        <div className="grid grid-cols-3 gap-1 rounded-full bg-secondary p-1">
          {roles.map((item) => {
            const selected = role === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                aria-pressed={selected}
                className={cn(
                  'relative h-10 rounded-full px-1 text-xs font-semibold sm:text-sm',
                  selected ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="sign-in-role"
                    className="absolute inset-0 rounded-full bg-card shadow-sm"
                    transition={SPRING}
                  />
                ) : null}
                <span className="relative">{item.label}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <AnimatePresence mode="wait" initial={false}>
        {path === 'choose' ? (
          <motion.div
            key="choose"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRING}
            className="mt-5 flex flex-col gap-3"
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={redirecting}
              onClick={googleAction}
              className="flex h-14 items-center justify-center gap-3 rounded-full bg-foreground px-5 text-base font-semibold text-background disabled:opacity-70"
            >
              <GoogleGlyph />
              {redirecting ? 'Opening Google…' : cloud ? 'Continue with Google' : 'Continue with Google profile'}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setError(null)
                setPath('email')
              }}
              className="flex h-14 items-center justify-center rounded-full border-2 border-border bg-background px-5 text-base font-semibold"
            >
              Quick Email Sign-In
            </motion.button>
            {error && (
              <p role="alert" className="text-center text-xs font-semibold leading-snug text-coral">
                {error}
              </p>
            )}
            <p className="flex items-start justify-center gap-1.5 text-center text-[11px] leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
              {cloud
                ? 'Uses real Google OAuth through Supabase Auth.'
                : 'No fake cloud sync: without Supabase env keys this creates a profile on this device only.'}
            </p>
          </motion.div>
        ) : (
          <motion.form
            key={path}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRING}
            className="mt-5 flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
          >
            <button
              type="button"
              onClick={() => {
                setError(null)
                setPath('choose')
              }}
              className="flex items-center gap-1 self-start text-sm font-semibold text-muted-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {path === 'google' ? 'Google profile' : 'Email sign-in'}
            </button>
            <p className="rounded-2xl bg-secondary/60 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-foreground ring-1 ring-border">
              {path === 'google'
                ? 'Device-only Google profile: this does not sign in to Google and does not sync to the cloud.'
                : 'Device-only email profile: this does not send an email and does not sync to the cloud.'}
            </p>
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
              whileTap={{ scale: 0.96 }}
              className="h-12 rounded-full bg-primary text-base font-semibold text-primary-foreground"
            >
              {path === 'google' ? 'Save device profile' : 'Save email profile'}
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>
    </Modal>
  )
}
