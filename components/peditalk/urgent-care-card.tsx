'use client'

import { useState } from 'react'
import {
  Check,
  Droplets,
  HeartPulse,
  LocateFixed,
  MapPin,
  Navigation,
  PhoneCall,
  Thermometer,
} from 'lucide-react'
import {
  NURSE_CHECKLIST_ITEMS,
  cleanZip,
  isUsZip,
  pediatricUrgentCareUrl,
  type NurseChecklistItem,
} from '@/lib/urgent-care'
import { cn } from '@/lib/utils'

const ITEM_ICON: Record<NurseChecklistItem['id'], typeof Thermometer> = {
  temp: Thermometer,
  meds: PhoneCall,
  hydration: Droplets,
  breathing: HeartPulse,
}

export function UrgentCareCard({
  defaultTemp = '',
  defaultMeds = '',
  className,
}: {
  defaultTemp?: string
  defaultMeds?: string
  className?: string
}) {
  const [zip, setZip] = useState('')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [temp, setTemp] = useState(defaultTemp)
  const [medsNote, setMedsNote] = useState(defaultMeds)

  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  const doneCount = NURSE_CHECKLIST_ITEMS.filter((item) => checked[item.id]).length

  const useMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Location is not available in this browser. Enter a ZIP code instead.')
      return
    }
    setLocating(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({ lat: position.coords.latitude, lng: position.coords.longitude })
        setLocating(false)
      },
      () => {
        setLocating(false)
        setError('Location access was blocked. Enter a ZIP code instead.')
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }

  const findCare = () => {
    const trimmed = zip.trim()
    if (coords) {
      window.open(pediatricUrgentCareUrl(coords), '_blank', 'noopener,noreferrer')
      return
    }
    if (isUsZip(trimmed)) {
      window.open(pediatricUrgentCareUrl({ zip: trimmed }), '_blank', 'noopener,noreferrer')
      return
    }
    setError('Enter a 5-digit ZIP code or tap “Use my location” first.')
  }

  const locationReady = Boolean(coords) || isUsZip(zip)

  return (
    <div
      className={cn(
        'flex w-full flex-col gap-3.5 rounded-md border border-border bg-[#F8FAFC] p-4 text-left text-foreground',
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]">
          <PhoneCall className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-bold tracking-tight text-foreground">Need care now?</p>
          <p className="text-[11.5px] font-medium leading-snug text-muted-foreground">
            Find a pediatric urgent care clinic nearby, or get ready before you call the nurse line.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <label className="relative flex min-w-[150px] flex-1 items-center">
            <span className="sr-only">ZIP code</span>
            <MapPin className="pointer-events-none absolute left-3 size-4 text-primary" aria-hidden="true" />
            <input
              type="text"
              inputMode="numeric"
              value={zip}
              onChange={(e) => {
                setZip(cleanZip(e.target.value))
                setCoords(null)
                setError(null)
              }}
              placeholder="ZIP code"
              maxLength={5}
              className="h-10 w-full rounded-md border border-border bg-white pl-9 pr-3 text-sm font-semibold outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </label>
          <button
            type="button"
            onClick={useMyLocation}
            disabled={locating}
            className="flex h-10 items-center justify-center gap-1.5 rounded-md border border-border bg-white px-3.5 text-xs font-bold text-foreground hover:border-primary disabled:opacity-60"
          >
            <LocateFixed className="size-3.5 text-primary" aria-hidden="true" />
            {locating ? 'Locating…' : coords ? 'Location set' : 'Use my location'}
          </button>
        </div>

        <button
          type="button"
          onClick={findCare}
          className={cn(
            'flex h-11 w-full items-center justify-center gap-2 rounded-md px-4 text-sm font-bold text-white',
            locationReady ? 'bg-primary hover:bg-[#115E59]' : 'bg-primary/60',
          )}
        >
          <Navigation className="size-4 shrink-0" aria-hidden="true" />
          Find Nearest Pediatric Urgent Care
        </button>

        {coords && (
          <p className="flex items-center gap-1 text-[10.5px] font-semibold text-primary">
            <Check className="size-3.5" aria-hidden="true" />
            Using your current location.
          </p>
        )}
        {error && (
          <p role="alert" className="text-[11px] font-bold text-[#B91C1C]">
            {error}
          </p>
        )}
        <p className="text-[10px] leading-snug text-muted-foreground">
          Opens Google Maps in a new tab. Call 911 now for trouble breathing, blue lips, a seizure, or a child who is hard to wake.
        </p>
      </div>

      <div className="flex flex-col gap-2 border-t border-border pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-foreground">Before You Call the Nurse Line</p>
          <span className="rounded border border-border bg-white px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-primary">
            {doneCount}/{NURSE_CHECKLIST_ITEMS.length} ready
          </span>
        </div>
        <ul className="flex flex-col gap-2">
          {NURSE_CHECKLIST_ITEMS.map((item) => {
            const Icon = ITEM_ICON[item.id]
            const isChecked = Boolean(checked[item.id])
            return (
              <li
                key={item.id}
                className={cn(
                  'flex flex-col gap-1.5 rounded-md border px-3 py-2',
                  isChecked ? 'border-primary/50 bg-[#F0FDFA]' : 'border-border bg-white',
                )}
              >
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggle(item.id)}
                    className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[#0F766E]"
                  />
                  <span className="flex flex-col gap-0.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                      <Icon className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                      {item.label}
                    </span>
                    <span className="text-[10.5px] font-medium leading-snug text-muted-foreground">{item.hint}</span>
                  </span>
                </label>
                {item.id === 'temp' && (
                  <input
                    type="text"
                    value={temp}
                    onChange={(e) => setTemp(e.target.value.slice(0, 24))}
                    placeholder="Current temp, e.g., 101.2°F at 3 PM"
                    aria-label="Current temperature"
                    className="h-9 rounded-md border border-border bg-[#F8FAFC] px-3 text-xs font-medium outline-none focus:border-primary"
                  />
                )}
                {item.id === 'meds' && (
                  <input
                    type="text"
                    value={medsNote}
                    onChange={(e) => setMedsNote(e.target.value.slice(0, 120))}
                    placeholder="Last OTC dose and time, e.g., Ibuprofen 100 mg at 2 PM"
                    aria-label="Last OTC dose and time"
                    className="h-9 rounded-md border border-border bg-[#F8FAFC] px-3 text-xs font-medium outline-none focus:border-primary"
                  />
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
