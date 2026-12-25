'use client'

import { useRef, useState, type ChangeEvent } from 'react'
import { Camera, ImagePlus, Trash2 } from 'lucide-react'
import { PHOTO_LABELS, compressPhoto, usePhotoVault } from '@/lib/photo-vault'
import { useSavedPasses } from '@/lib/saved-passes'
import { useAppNav } from './navigation-context'
import { useLang, b } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const GENERAL = '__general__'

/**
 * Local-only Photo Visit Vault view.
 * Keeps up to 3 timestamped photos per pass in this browser. Photos are only
 * shared in a clinic handoff when the family marks "Share in handoff".
 */
export function PhotoVaultView() {
  const { passes } = useSavedPasses()
  const { navigate } = useAppNav()
  const { lang } = useLang()

  const [selectedId, setSelectedId] = useState('')
  const passId =
    selectedId && (selectedId === GENERAL || passes.some((pass) => pass.passId === selectedId))
      ? selectedId
      : passes[0]?.passId ?? GENERAL
  const linked = passId !== GENERAL

  const vault = usePhotoVault(passId)
  const inputRef = useRef<HTMLInputElement>(null)
  const [label, setLabel] = useState<string>(PHOTO_LABELS[0])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file (JPG, PNG, or HEIC-converted photo).')
      return
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('That photo is over 12 MB. Choose a smaller one.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const dataUrl = await compressPhoto(file)
      const added = vault.add(dataUrl, label)
      if (!added) setError('You can keep up to 3 photos per pass.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add this photo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="min-h-[60vh] px-4 pb-24 pt-4 sm:px-5 lg:pt-8">
      <div className="mx-auto mb-10 flex max-w-3xl flex-col items-center gap-3 text-center">
        <h2 className="text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">
          {b(lang, 'Photo Visit Vault', 'Fotos de la visita')}
        </h2>
        <p className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground">
          {b(
            lang,
            'Keep up to 3 timestamped photos with a body-pin label. They stay in this browser. A photo enters a clinic handoff only when you mark “Share in handoff”.',
            'Guarda hasta 3 fotos con fecha y etiqueta del cuerpo. Quedan en este navegador. Una foto entra en el enlace para la clínica solo cuando marcas “Compartir en entrega”.',
          )}
        </p>
      </div>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        {/* Choose which pass the photos belong to */}
        <div className="rounded-[1.75rem] border border-border bg-card p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-extrabold">{b(lang, 'Choose a pass', 'Elige un pase')}</p>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {b(lang, 'Local only', 'Solo local')} · {vault.photos.length}/3
            </span>
          </div>
          {passes.length === 0 ? (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              No saved passes yet. You can keep general visit photos here, or{' '}
              <button
                type="button"
                onClick={() => navigate('pass')}
                className="font-bold text-primary underline-offset-2 hover:underline"
              >
                make a pass
              </button>{' '}
              to link photos to it.
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            {passes.map((pass) => {
              const active = passId === pass.passId
              return (
                <button
                  key={pass.passId}
                  type="button"
                  onClick={() => setSelectedId(pass.passId)}
                  aria-pressed={active}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-colors',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-foreground hover:border-primary/40',
                  )}
                >
                  {pass.patientName || 'Unnamed pass'}
                  <span className="font-mono opacity-70">{pass.passId}</span>
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setSelectedId(GENERAL)}
              aria-pressed={!linked}
              className={cn(
                'rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-colors',
                !linked
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-foreground hover:border-primary/40',
              )}
            >
              {b(lang, 'General photos', 'Fotos generales')}
            </button>
          </div>
          {!linked ? (
            <p className="mt-3 rounded-xl bg-secondary/50 px-3 py-2 text-[11px] font-medium leading-snug text-muted-foreground">
              These photos are not linked to a pass, so they stay on this device and are not added to a clinic handoff.
              Pick a saved pass to share a photo in a handoff.
            </p>
          ) : null}
        </div>

        {/* Photos + add photo */}
        <div className="flex flex-col gap-4 rounded-[1.75rem] border border-border bg-card p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-2">
            <Camera className="size-4 text-primary" aria-hidden="true" />
            <p className="text-sm font-extrabold">{b(lang, 'Photos on this device', 'Fotos en este dispositivo')}</p>
          </div>

          {vault.photos.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-border px-4 py-8 text-center">
              <p className="text-sm font-bold">No photos yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add a photo of a rash, throat, or injury. It is downscaled and saved in this browser only.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {vault.photos.map((photo) => (
                <li key={photo.id} className="flex flex-col gap-3 rounded-2xl bg-secondary/30 p-3 ring-1 ring-border sm:flex-row">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.dataUrl}
                    alt={`${photo.label} photo taken ${photo.takenAt}`}
                    className="size-28 shrink-0 rounded-xl object-cover sm:size-32"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <select
                        value={photo.label}
                        onChange={(e) => vault.update(photo.id, { label: e.target.value })}
                        aria-label="Body-pin label"
                        className="h-10 min-w-0 flex-1 rounded-xl border-2 border-border bg-background px-3 text-xs font-bold outline-none focus:border-primary"
                      >
                        {PHOTO_LABELS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => vault.remove(photo.id)}
                        aria-label="Remove photo"
                        className="flex size-10 shrink-0 items-center justify-center rounded-full text-coral hover:bg-coral/10"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={photo.note}
                      onChange={(e) => vault.update(photo.id, { note: e.target.value.slice(0, 140) })}
                      placeholder="Short note (e.g., rash behind left knee)"
                      aria-label="Photo note"
                      className="h-10 rounded-xl border-2 border-border bg-background px-3 text-xs font-medium outline-none focus:border-primary"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold text-muted-foreground">{photo.takenAt}</span>
                      {linked ? (
                        <label className="flex items-center gap-2 text-xs font-bold">
                          <input
                            type="checkbox"
                            checked={photo.shareInHandoff}
                            onChange={(e) => vault.update(photo.id, { shareInHandoff: e.target.checked })}
                            className="size-4 accent-[#059669]"
                          />
                          Share in handoff
                        </label>
                      ) : (
                        <span className="text-[10.5px] font-semibold text-muted-foreground">Local only</span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {vault.canAdd && (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-dashed border-primary/35 bg-primary/[0.03] p-4">
              <p className="text-sm font-bold">Add a photo</p>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  aria-label="Body-pin label for the next photo"
                  className="h-11 min-w-0 flex-1 rounded-full border-2 border-border bg-background px-4 text-xs font-bold outline-none focus:border-primary"
                >
                  {PHOTO_LABELS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={busy}
                  className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-60"
                >
                  <ImagePlus className="size-4" aria-hidden="true" />
                  {busy ? 'Adding…' : 'Add photo'}
                </button>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  onChange={onFile}
                  className="sr-only"
                  aria-label="Add visit photo"
                />
              </div>
              <p className="text-[11px] leading-snug text-muted-foreground">
                Up to 3 photos per {linked ? 'pass' : 'vault'}. Photos are downscaled before saving and never leave this
                browser unless you mark “Share in handoff” and turn on photo sharing in a clinic handoff.
              </p>
            </div>
          )}

          {error ? (
            <p role="alert" className="text-xs font-bold text-coral">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
