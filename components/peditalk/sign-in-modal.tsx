'use client'

import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, X } from 'lucide-react'
import { Modal } from './modal'
import { SPRING } from '@/lib/motion'
import { continueWithEmail, continueWithGoogle, type Role } from '@/lib/session'
import { cn } from '@/lib/utils'

const roles: { id: Role; label: string }[] = [
  { id: 'teen', label: 'Teen' },
  { id: 'parent', label: 'Parent' },
  { id: 'premed', label: 'Pre-Med Student' },
]

export function SignInModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const close = useCallback(() => onClose(), [onClose])
  const [path, setPath] = useState<'choose' | 'google' | 'email'>('choose')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('teen')
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setPath('choose')
    setName('')
    setEmail('')
    setRole('teen')
    setError(null)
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
        Every tool works without an account. Signing in keeps passes, streaks, and quiz scores on this device.
      </p>

      <AnimatePresence mode="wait" initial={false}>
        {path === 'choose' ? (
          <motion.div
            key="choose"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRING}
            className="mt-6 flex flex-col gap-3"
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setError(null)
                setPath('google')
              }}
              className="flex h-14 items-center justify-center gap-3 rounded-full bg-foreground px-5 text-base font-semibold text-background"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-background text-sm font-extrabold text-foreground">
                G
              </span>
              Continue with Google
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
            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Google uses a client-side profile until Firebase or Supabase is connected.
            </p>
          </motion.div>
        ) : (
          <motion.form
            key={path}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRING}
            className="mt-6 flex flex-col gap-4"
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
            {path === 'google' ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                Add the name and email from your Google account. This stays in the browser until real sign-in is connected.
              </p>
            ) : null}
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
            <fieldset className="flex flex-col gap-2">
              <legend className="text-sm font-semibold">Role</legend>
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
                      <span className="relative">{item.label === 'Pre-Med Student' ? 'Pre-Med' : item.label}</span>
                    </button>
                  )
                })}
              </div>
            </fieldset>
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
              {path === 'google' ? 'Save Google profile' : 'Save email sign-in'}
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>
    </Modal>
  )
}
