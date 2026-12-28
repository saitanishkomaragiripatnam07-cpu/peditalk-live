'use client'

import { useMemo, useState } from 'react'
import { Building2, Check, Plus, Search, Trash2, X } from 'lucide-react'
import { Modal } from './modal'
import { useAppNav } from './navigation-context'
import { useV3Settings } from '@/lib/v3-settings'
import { SPECIALTY_GROUPS, useSpecialtyPacks, type SpecialtyPack } from '@/lib/specialty-packs'
import { b, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function SpecialtyDirectory({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang } = useLang()
  const { settings, update } = useV3Settings()
  const { all, addDepartment, removeDepartment } = useSpecialtyPacks()
  const { importToPass } = useAppNav()

  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [name, setName] = useState('')
  const [group, setGroup] = useState<string>('Other')
  const [focus, setFocus] = useState('')
  const [questionsText, setQuestionsText] = useState('')

  const active = useMemo(() => all.find((item) => item.id === settings.specialtyId) ?? null, [all, settings.specialtyId])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return all
    return all.filter((item) =>
      [item.name, item.group, item.focus, ...item.questions].join(' ').toLowerCase().includes(q),
    )
  }, [all, query])

  const grouped = useMemo(() => {
    const map = new Map<string, SpecialtyPack[]>()
    for (const item of filtered) {
      const list = map.get(item.group) ?? []
      list.push(item)
      map.set(item.group, list)
    }
    return Array.from(map.entries())
  }, [filtered])

  const submitDepartment = () => {
    const clean = name.trim()
    if (!clean) return
    const id = addDepartment({
      name: clean,
      group,
      focus,
      questions: questionsText.split('\n'),
    })
    if (id) update({ specialtyId: id })
    setName('')
    setGroup('Other')
    setFocus('')
    setQuestionsText('')
    setFormOpen(false)
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="specialty-directory-title" wide>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-primary">
            {b(lang, 'Hospital specialty directory', 'Directorio de especialidades')}
          </p>
          <h2 id="specialty-directory-title" className="text-2xl font-extrabold tracking-tight">
            {b(lang, 'Choose a department', 'Elige un departamento')}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary"
          aria-label={b(lang, 'Close specialty directory', 'Cerrar directorio')}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {b(
          lang,
          'Pick the department that fits this visit. Add your own department if it is not listed.',
          'Elige el departamento que corresponde a esta visita. Agrega tu propio departamento si no aparece.',
        )}
      </p>

      {active && (
        <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-primary/25 bg-primary/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-extrabold">{active.name}</p>
            <span className="rounded-full bg-card px-2.5 py-1 font-mono text-[10px] font-bold text-primary ring-1 ring-primary/25">
              {active.group}
            </span>
          </div>
          {active.focus && <p className="text-xs font-semibold leading-relaxed text-muted-foreground">{active.focus}</p>}
          {active.questions.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {b(lang, 'Suggested questions', 'Preguntas sugeridas')}
              </p>
              {active.questions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    importToPass({ question: q })
                    onClose()
                  }}
                  className="rounded-xl bg-card px-3 py-2 text-left text-xs font-semibold ring-1 ring-border hover:bg-secondary"
                >
                  + {q}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="relative flex flex-1 items-center">
          <span className="sr-only">{b(lang, 'Search departments', 'Buscar departamentos')}</span>
          <Search className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={b(lang, 'Search by specialty, focus, or question', 'Buscar por especialidad o tema')}
            className="h-11 w-full rounded-full border-2 border-border bg-background pl-10 pr-4 text-sm font-medium outline-none placeholder:text-muted-foreground/70 focus:border-primary"
          />
        </label>
        <button
          type="button"
          onClick={() => setFormOpen((value) => !value)}
          aria-expanded={formOpen}
          className="flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border-2 border-dashed border-primary/45 bg-primary/5 px-4 text-xs font-bold text-primary hover:bg-primary/10"
        >
          <Plus className="size-4" aria-hidden="true" />
          {b(lang, 'Custom department', 'Departamento propio')}
        </button>
      </div>

      {formOpen && (
        <div className="mt-3 flex flex-col gap-3 rounded-2xl border border-border bg-secondary/30 p-4">
          <p className="flex items-center gap-1.5 text-sm font-extrabold">
            <Building2 className="size-4 text-primary" aria-hidden="true" />
            {b(lang, 'Build a custom department', 'Crear un departamento propio')}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-bold">
              {b(lang, 'Department name', 'Nombre del departamento')}
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value.slice(0, 60))}
                placeholder={b(lang, 'e.g., Pediatric Sleep Clinic', 'ej., Clínica de sueño pediátrica')}
                className="h-11 rounded-xl border-2 border-border bg-card px-3.5 text-sm font-medium outline-none focus:border-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-bold">
              {b(lang, 'Hospital group', 'Grupo del hospital')}
              <select
                value={group}
                onChange={(event) => setGroup(event.target.value)}
                className="h-11 rounded-xl border-2 border-border bg-card px-3.5 text-sm font-semibold outline-none focus:border-primary"
              >
                {SPECIALTY_GROUPS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-xs font-bold">
            {b(lang, 'What this department handles', 'Qué atiende este departamento')}
            <input
              type="text"
              value={focus}
              onChange={(event) => setFocus(event.target.value.slice(0, 160))}
              placeholder={b(lang, 'Short plain-language focus', 'Tema en lenguaje claro')}
              className="h-11 rounded-xl border-2 border-border bg-card px-3.5 text-sm font-medium outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-bold">
            {b(lang, 'Suggested questions (one per line)', 'Preguntas sugeridas (una por línea)')}
            <textarea
              value={questionsText}
              onChange={(event) => setQuestionsText(event.target.value.slice(0, 600))}
              rows={3}
              placeholder={b(lang, 'What should we ask at this visit?', '¿Qué debemos preguntar en la visita?')}
              className="w-full resize-none rounded-xl border-2 border-border bg-card px-3.5 py-2.5 text-sm font-medium outline-none focus:border-primary"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={submitDepartment}
              disabled={!name.trim()}
              className="flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground disabled:opacity-40"
            >
              <Check className="size-3.5" aria-hidden="true" />
              {b(lang, 'Save department', 'Guardar departamento')}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="h-10 rounded-full border border-border bg-card px-4 text-xs font-bold"
            >
              {b(lang, 'Cancel', 'Cancelar')}
            </button>
          </div>
        </div>
      )}

      <div className="mt-4 flex max-h-[46vh] flex-col gap-4 overflow-y-auto pr-1">
        {grouped.length === 0 && (
          <p className="py-6 text-center text-sm font-semibold text-muted-foreground">
            {b(lang, 'No department matches that search.', 'Ningún departamento coincide.')}
          </p>
        )}
        {grouped.map(([groupName, items]) => (
          <div key={groupName} className="flex flex-col gap-2">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{groupName}</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {items.map((item) => {
                const selected = settings.specialtyId === item.id
                return (
                  <li key={item.id} className="flex items-stretch gap-1.5">
                    <button
                      type="button"
                      onClick={() => update({ specialtyId: selected ? '' : item.id })}
                      aria-pressed={selected}
                      className={cn(
                        'flex flex-1 flex-col items-start gap-0.5 rounded-2xl border-2 px-3.5 py-2.5 text-left transition-colors',
                        selected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background hover:border-primary/40',
                      )}
                    >
                      <span className="text-sm font-bold leading-tight">{item.name}</span>
                      {item.focus && (
                        <span
                          className={cn(
                            'text-[11px] font-medium leading-snug',
                            selected ? 'opacity-85' : 'text-muted-foreground',
                          )}
                        >
                          {item.focus}
                        </span>
                      )}
                    </button>
                    {item.custom && (
                      <button
                        type="button"
                        onClick={() => {
                          removeDepartment(item.id)
                          if (selected) update({ specialtyId: '' })
                        }}
                        aria-label={b(lang, `Delete ${item.name}`, `Borrar ${item.name}`)}
                        className="flex w-9 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground hover:border-coral/50 hover:text-coral"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </Modal>
  )
}
