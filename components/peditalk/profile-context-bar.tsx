'use client'

import { ShieldCheck, UserRoundCog } from 'lucide-react'
import { cn } from '@/lib/utils'
import { roleLabel, type SubjectRole } from '@/lib/family-profiles'

export type ProfileContext = {
  name: string
  role?: SubjectRole
  age?: string
  weight?: string
  submittedBy?: string
  consentNote?: string
  allergies?: string
  conditions?: string
  activeMeds?: string
  pharmacy?: string
  pediatrician?: string
}

/** Active profile bar shown in check-in and handoff views. */
export function ProfileContextBar({
  profile,
  onSwitch,
  className,
}: {
  profile: ProfileContext | null
  onSwitch: () => void
  className?: string
}) {
  return (
    <section
      aria-label="Active profile context"
      className={cn(
        'flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md border border-[#E2E8F0] bg-white px-4 py-3',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded bg-[#F8FAFC] text-[#0F766E]" aria-hidden="true">
          <ShieldCheck className="size-4" />
        </span>
        {profile ? (
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline gap-x-2 text-xs font-extrabold text-[#0F172A]">
              <span className="truncate">{profile.name || 'Unnamed profile'}</span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                {profile.role ? roleLabel(profile.role) : 'Profile'}
              </span>
              {profile.submittedBy && (
                <span className="text-[11px] font-semibold text-[#475569]">· Submitted by {profile.submittedBy}</span>
              )}
            </p>
            <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] leading-snug text-[#475569]">
              {(profile.age || profile.weight) && (
                <div className="flex gap-1">
                  <dt className="font-bold text-[#0F172A]">Age / weight:</dt>
                  <dd className="tabular-nums">{[profile.age ? `${profile.age} yr` : null, profile.weight].filter(Boolean).join(' · ')}</dd>
                </div>
              )}
              {profile.allergies && (
                <div className="flex gap-1">
                  <dt className="font-bold text-[#0F172A]">Allergies:</dt>
                  <dd>{profile.allergies}</dd>
                </div>
              )}
              {profile.activeMeds && (
                <div className="flex gap-1">
                  <dt className="font-bold text-[#0F172A]">Active meds:</dt>
                  <dd>{profile.activeMeds}</dd>
                </div>
              )}
              {profile.pharmacy && (
                <div className="flex gap-1">
                  <dt className="font-bold text-[#0F172A]">Pharmacy:</dt>
                  <dd>{profile.pharmacy}</dd>
                </div>
              )}
              {profile.pediatrician && (
                <div className="flex gap-1">
                  <dt className="font-bold text-[#0F172A]">Pediatrician:</dt>
                  <dd>{profile.pediatrician}</dd>
                </div>
              )}
            </dl>
          </div>
        ) : (
          <div>
            <p className="text-xs font-extrabold text-[#0F172A]">No profile confirmed yet</p>
            <p className="text-[11px] font-medium text-[#475569]">
              Confirm who this pass is for before generating or opening a pass.
            </p>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onSwitch}
        className="no-print inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-[11px] font-bold text-[#0F172A] transition-colors duration-150 ease-out hover:border-[#0F766E] hover:text-[#0F766E]"
      >
        <UserRoundCog className="size-3.5" aria-hidden="true" />
        Switch Profile / Edit Role
      </button>
    </section>
  )
}
