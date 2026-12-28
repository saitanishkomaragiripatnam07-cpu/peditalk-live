'use client'

import { useCallback, useState } from 'react'
import { motion } from 'motion/react'
import { Download, X } from 'lucide-react'
import { Modal } from './modal'
import { downloadSubscribersCsv, useSubscribers } from '@/lib/digest'

const PASSCODE = 'pedi2026'

export function FounderAdmin() {
  const subscribers = useSubscribers()
  const [open, setOpen] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const [code, setCode] = useState('')
  const [shake, setShake] = useState(0)
  const close = useCallback(() => {
    setOpen(false)
    setCode('')
  }, [])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Founder Admin
      </button>
      <Modal open={open} onClose={close} labelledBy="founder-title" wide>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">Private</p>
            <h2 id="founder-title" className="text-2xl font-extrabold tracking-tight">
              Subscriber Dashboard
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            className="flex size-9 items-center justify-center rounded-full bg-secondary"
            aria-label="Close dashboard"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {unlocked ? (
          <div className="mt-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-muted-foreground">
                {subscribers.length} {subscribers.length === 1 ? 'signup' : 'signups'} on this device
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                disabled={subscribers.length === 0}
                onClick={() => downloadSubscribersCsv(subscribers)}
                className="flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-40"
              >
                <Download className="size-4" aria-hidden="true" />
                Export Emails as CSV
              </motion.button>
            </div>
            {subscribers.length === 0 ? (
              <p className="rounded-md bg-secondary px-4 py-6 text-center text-sm">No signups yet.</p>
            ) : (
              <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-md border border-border">
                {subscribers.map((row) => (
                  <li key={row.email} className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">{row.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{row.email}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      {new Date(row.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <motion.form
            key={shake}
            animate={shake ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-6 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (code.trim() === PASSCODE) {
                setUnlocked(true)
                return
              }
              setShake((value) => value + 1)
            }}
          >
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Passcode
              <input
                type="password"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                autoComplete="off"
                className="h-12 rounded-md border-2 border-border bg-background px-4 text-base outline-none focus:border-primary"
              />
            </label>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.96 }}
              className="h-12 rounded-full bg-primary font-semibold text-primary-foreground"
            >
              Unlock
            </motion.button>
          </motion.form>
        )}
      </Modal>
    </>
  )
}
