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
        'flex w-full flex-col gap-3.5 rounded-2xl border border-[#E5DCCB] bg-[#FAF8F5] p-4 text-left text-[#111827] shadow-sm',
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-600/10 text-red-700">
          <PhoneCall className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-extrabold tracking-tight">Need care now?</p>
          <p className="text-[11.5px] font-medium leading-snug text-[#111827]/70">
            Find a pediatric urgent care clinic nearby, or get ready before you call the nurse line.
          </p>
        </div>
      </div>

      {/* ZIP + geolocation */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <label className="relative flex min-w-[150px] flex-1 items-center">
            <span className="sr-only">ZIP code</span>
            <MapPin className="pointer-events-none absolute left-3.5 size-4 text-[#059669]" aria-hidden="true" />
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
              className="h-11 w-full rounded-full border-2 border-[#E5DCCB] bg-white pl-10 pr-4 text-sm font-semibold outline-none transition-colors placeholder:text-[#111827]/45 focus:border-[#059669]"
            />
          </label>
          <button
            type="button"
            onClick={useMyLocation}
            disabled={locating}
            className="flex h-11 items-center justify-center gap-1.5 rounded-full border-2 border-[#E5DCCB] bg-white px-4 text-xs font-bold text-[#111827] transition-colors hover:border-[#059669] disabled:opacity-60"
          >
            <LocateFixed className="size-3.5 text-[#059669]" aria-hidden="true" />
            {locating ? 'Locating…' : coords ? 'Location set' : 'Use my location'}
          </button>
        </div>

        <button
          type="button"
          onClick={findCare}
          className={cn(
            'flex h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-extrabold text-white shadow-md transition-opacity',
            locationReady ? 'bg-[#059669] hover:opacity-95' : 'bg-[#059669]/60',
          )}
        >
          <Navigation className="size-4 shrink-0" aria-hidden="true" />
          Find Nearest Pediatric Urgent Care
        </button>

        {coords && (
          <p className="flex items-center gap-1 text-[10.5px] font-semibold text-[#059669]">
            <Check className="size-3.5" aria-hidden="true" />
            Using your current location.
          </p>
        )}
        {error && (
          <p role="alert" className="text-[11px] font-bold text-red-700">
            {error}
          </p>
        )}
        <p className="text-[10px] leading-snug text-[#111827]/55">
          Opens Google Maps in a new tab. Call 911 now for trouble breathing, blue lips, a seizure, or a child who is hard to wake.
        </p>
      </div>

      {/* Nurse line checklist */}
      <div className="flex flex-col gap-2 border-t border-[#E5DCCB] pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#111827]/75">
            Before You Call the Nurse Line
          </p>
          <span className="rounded-full bg-[#059669]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#059669]">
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
                  'flex flex-col gap-1.5 rounded-xl border-2 px-3 py-2 transition-colors',
                  isChecked ? 'border-[#059669]/45 bg-[#059669]/[0.07]' : 'border-[#E5DCCB] bg-white',
                )}
              >
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggle(item.id)}
                    className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[#059669]"
                  />
                  <span className="flex flex-col gap-0.5">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold">
                      <Icon className="size-3.5 shrink-0 text-[#059669]" aria-hidden="true" />
                      {item.label}
                    </span>
                    <span className="text-[10.5px] font-medium leading-snug text-[#111827]/60">{item.hint}</span>
                  </span>
                </label>
                {item.id === 'temp' && (
                  <input
                    type="text"
                    value={temp}
                    onChange={(e) => setTemp(e.target.value.slice(0, 24))}
                    placeholder="Current temp, e.g., 101.2°F at 3 PM"
                    aria-label="Current temperature"
                    className="h-9 rounded-lg border border-[#E5DCCB] bg-[#FAF8F5] px-3 text-xs font-medium outline-none focus:border-[#059669]"
                  />
                )}
                {item.id === 'meds' && (
                  <input
                    type="text"
                    value={medsNote}
                    onChange={(e) => setMedsNote(e.target.value.slice(0, 120))}
                    placeholder="Last OTC dose and time, e.g., Ibuprofen 100 mg at 2 PM"
                    aria-label="Last OTC dose and time"
                    className="h-9 rounded-lg border border-[#E5DCCB] bg-[#FAF8F5] px-3 text-xs font-medium outline-none focus:border-[#059669]"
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
