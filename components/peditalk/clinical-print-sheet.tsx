'use client'

import type { PassData } from '@/lib/pass-types'
import { ClinicalHandoffForm } from './clinical-handoff-form'

/** Printable formal intake summary used by the pass printer portal. */
export function ClinicalPrintSheet({ data }: { data: PassData }) {
  return <ClinicalHandoffForm data={data} />
}
