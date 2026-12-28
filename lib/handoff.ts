'use client'

import { buildSbar, buildSoap, getDosingReferences, parseAgeMonths, type SoapNote } from './clinical'
import { getAllConcerns, hasHighRiskFlag, type PassData } from './pass-types'
import { getUrgencyMeta } from './share-link'
import { buildSpanishSbar, translateKnown, translateText, type Language } from './spanish'
import type { PhotoPin } from './photo-vault'

export type HandoffSbar = {
  situation: string
  background: string
  assessment: string
  request: string
  full: string
}

export type HandoffPayload = {
  passId: string
  patientName: string
  age: string
  weight: string
  relationship: string
  /** Profile ownership & relationship metadata (optional for older payloads). */
  profileId?: string
  subjectRole?: 'child' | 'teen' | 'self'
  dob?: string
  submittedBy?: string
  consentNote?: string
  activeMeds?: string
  pharmacy?: string
  pediatrician?: string
  concerns: string[]
  description: string
  duration: string
  course: string
  temperature: string
  medsTried: string
  allergies: string
  conditions: string
  vitals: string
  redFlags: string[]
  highRiskFlag: boolean
  urgency: { level: 'Low' | 'Moderate' | 'High'; score: number; label: string; hint: string }
  visitGoal: string
  question: string
  extraQuestion: string
  pinnedQuestions: string[]
  dosingReference: string
  /** Bilingual SBAR blocks for the in-app EN/ES toggle. */
  sbar: { en: HandoffSbar; es: HandoffSbar }
  photos: { label: string; note: string; takenAt: string; dataUrl: string }[]
  generatedAt: string
  /** Plain-language boundary shown at the top and bottom of every handoff view. */
  disclaimer: string
}

export const HANDOFF_DISCLAIMER =
  'Patient-supplied handoff summary. This is not the legal medical record and not a HIPAA-certified EHR portal. It is an educational visit-prep summary written by the family. In an emergency, call 911.'

export const HANDOFF_TTL_OPTIONS = [
  { hours: 2, label: '2 hours' },
  { hours: 3, label: '3 hours' },
  { hours: 4, label: '4 hours' },
] as const

export type HandoffTtlHours = (typeof HANDOFF_TTL_OPTIONS)[number]['hours']

export function buildHandoffPayload(
  data: PassData,
  options?: { includePhotos?: boolean; photos?: PhotoPin[]; lang?: Language },
): HandoffPayload {
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const dosing = getDosingReferences(data.weight).references[0]
  const concerns = getAllConcerns(data)
  const en = buildSbar(data)
  const es = buildSpanishSbar(data)
  const photos =
    options?.includePhotos && options.photos
      ? options.photos.map((pin) => ({
          label: pin.label,
          note: pin.note,
          takenAt: pin.takenAt,
          dataUrl: pin.dataUrl,
        }))
      : []
  return {
    passId: data.passId,
    patientName: data.patientName || 'Patient',
    age: data.age || '',
    weight: data.weight || '',
    relationship: data.relationship || 'Self / Teen',
    profileId: data.profileId,
    subjectRole: data.subjectRole,
    dob: data.dob,
    submittedBy: data.submittedBy,
    consentNote: data.consentNote,
    activeMeds: data.activeMeds,
    pharmacy: data.pharmacy,
    pediatrician: data.pediatrician,
    concerns,
    description: data.description || '',
    duration: data.duration || '',
    course: data.course || '',
    temperature: data.temperature || '',
    medsTried: data.medsTried || '',
    allergies: data.allergies || '',
    conditions: data.conditions || '',
    vitals: data.vitals || '',
    redFlags: data.redFlags ?? [],
    highRiskFlag: hasHighRiskFlag(data.redFlags),
    urgency: { level: urgency.level, score: urgency.score, label: urgency.label, hint: urgency.hint },
    visitGoal: data.visitGoal || '',
    question: data.question || '',
    extraQuestion: data.extraQuestion || '',
    pinnedQuestions: data.pinnedQuestions ?? [],
    dosingReference: dosing ? `${dosing.drug}: ${dosing.doseRange}, ${dosing.frequency}; ${dosing.maxDaily}. Educational reference only.` : '',
    sbar: {
      en: { situation: en.situation, background: en.background, assessment: en.assessment, request: en.request, full: en.full },
      es: { situation: es.situation, background: es.background, assessment: es.assessment, request: es.request, full: es.full },
    },
    photos,
    generatedAt: new Date().toISOString(),
    disclaimer: HANDOFF_DISCLAIMER,
  }
}

/** Plain-text SBAR for pasting into a chart. */
export function handoffSbarText(payload: HandoffPayload, lang: Language) {
  const sbar = payload.sbar[lang]
  const lines = [
    `SBAR — ${payload.patientName}${payload.age ? `, age ${payload.age}` : ''}${payload.weight ? `, ${payload.weight}` : ''} · ${payload.passId}`,
    `Urgency: ${payload.urgency.label}`,
    '',
    `${lang === 'es' ? 'S (Situación)' : 'S (Situation)'}: ${sbar.situation}`,
    `${lang === 'es' ? 'B (Antecedentes)' : 'B (Background)'}: ${sbar.background}`,
    `${lang === 'es' ? 'A (Evaluación)' : 'A (Assessment)'}: ${sbar.assessment}`,
    `${lang === 'es' ? 'R (Solicitud)' : 'R (Request)'}: ${sbar.request}`,
    '',
    `${lang === 'es' ? 'Alergias' : 'Allergies'}: ${payload.allergies || (lang === 'es' ? 'Ninguna reportada' : 'None reported')}`,
    `${lang === 'es' ? 'Señales de seguridad' : 'Safety flags'}: ${payload.redFlags.length ? payload.redFlags.map((f) => (lang === 'es' ? translateKnown(f) : f)).join(', ') : lang === 'es' ? 'Ninguna marcada' : 'None checked'}`,
    '',
    HANDOFF_DISCLAIMER,
  ]
  return lines.join('\n')
}

/** Convert a handoff payload back into PassData for clinical note builders. */
export function handoffToPassData(payload: HandoffPayload): PassData {
  return {
    passId: payload.passId,
    patientName: payload.patientName,
    age: payload.age,
    weight: payload.weight,
    relationship: payload.relationship as PassData['relationship'],
    profileId: payload.profileId,
    subjectRole: payload.subjectRole,
    dob: payload.dob,
    submittedBy: payload.submittedBy,
    consentNote: payload.consentNote,
    activeMeds: payload.activeMeds,
    pharmacy: payload.pharmacy,
    pediatrician: payload.pediatrician,
    concern: payload.concerns[0] || 'Checkup concern',
    categories: payload.concerns,
    description: payload.description,
    duration: payload.duration,
    course: payload.course,
    temperature: payload.temperature,
    medsTried: payload.medsTried,
    allergies: payload.allergies,
    conditions: payload.conditions,
    vitals: payload.vitals,
    redFlags: payload.redFlags,
    severity: payload.urgency.score,
    visitGoal: payload.visitGoal,
    question: payload.question,
    extraQuestion: payload.extraQuestion,
    pinnedQuestions: payload.pinnedQuestions,
    date: '',
    time: '',
  }
}

export function handoffSoap(payload: HandoffPayload): SoapNote {
  return buildSoap(handoffToPassData(payload))
}

/** Plain-text SOAP note for pasting into a chart. */
export function handoffSoapText(payload: HandoffPayload) {
  return handoffSoap(payload).full
}

/** FHIR-style structured bundle for import into a chart or research pipeline (JSON download). */
export function handoffFhirBundle(payload: HandoffPayload) {
  const ageMonths = parseAgeMonths(payload.age)
  const flag = (text: string, severity: 'warning' | 'info' = 'info') => ({
    resourceType: 'Flag',
    id: `flag-${Math.abs(hash(text))}`,
    status: 'active',
    category: [{ text: severity === 'warning' ? 'Safety' : 'Visit prep' }],
    code: { text },
  })
  return {
    resourceType: 'Bundle',
    type: 'collection',
    id: `peditalk-handoff-${payload.passId.toLowerCase()}`,
    timestamp: new Date().toISOString(),
    meta: {
      tag: [{ system: 'https://mypeditalk.com/handoff', code: 'patient-supplied-handoff' }],
      note: 'FHIR-style export of a patient-supplied handoff summary. Not a legal medical record.',
    },
    entry: [
      {
        resource: {
          resourceType: 'Patient',
          id: payload.passId.toLowerCase(),
          name: [{ text: payload.patientName }],
          gender: 'unknown',
          extension: [
            ...(payload.age
              ? [
                  {
                    url: 'http://hl7.org/fhir/StructureDefinition/patient-age',
                    valueString: payload.age,
                    ...(ageMonths !== null ? { valueQuantity: { value: ageMonths, unit: 'mo' } } : {}),
                  },
                ]
              : []),
            ...(payload.relationship ? [{ url: 'https://mypeditalk.com/fhir/relationship', valueString: payload.relationship }] : []),
          ],
        },
      },
      ...(payload.weight
        ? [
            {
              resource: {
                resourceType: 'Observation',
                id: 'weight',
                status: 'preliminary',
                code: { text: 'Body weight (patient-reported)' },
                valueString: payload.weight,
              },
            },
          ]
        : []),
      ...(payload.temperature
        ? [
            {
              resource: {
                resourceType: 'Observation',
                id: 'temperature',
                status: 'preliminary',
                code: { text: 'Body temperature (patient-reported)' },
                valueString: payload.temperature,
              },
            },
          ]
        : []),
      ...(payload.vitals
        ? [
            {
              resource: {
                resourceType: 'Observation',
                id: 'vitals',
                status: 'preliminary',
                code: { text: 'Vitals and habits (patient-reported)' },
                valueString: payload.vitals,
              },
            },
          ]
        : []),
      {
        resource: {
          resourceType: 'Condition',
          id: 'presenting-concerns',
          clinicalStatus: { text: 'active' },
          code: { text: payload.concerns.join(', ') || 'Checkup concern' },
          note: [
            { text: payload.description || 'No narrative provided.' },
            { text: `Duration: ${payload.duration}${payload.course ? ` · ${payload.course}` : ''}` },
          ],
          subject: { reference: `Patient/${payload.passId.toLowerCase()}` },
        },
      },
      ...(payload.allergies
        ? [
            {
              resource: {
                resourceType: 'AllergyIntolerance',
                id: 'allergy',
                clinicalStatus: { text: 'active' },
                code: { text: payload.allergies },
                patient: { reference: `Patient/${payload.passId.toLowerCase()}` },
              },
            },
          ]
        : []),
      ...(payload.medsTried
        ? [
            {
              resource: {
                resourceType: 'MedicationStatement',
                id: 'meds-tried',
                status: 'completed',
                medicationCodeableConcept: { text: payload.medsTried },
                note: [{ text: 'Patient-reported home medications / remedies tried.' }],
              },
            },
          ]
        : []),
      ...payload.redFlags.map((text) => ({ resource: flag(text, payload.highRiskFlag ? 'warning' : 'info') })),
      ...(payload.sbar.en
        ? [
            {
              resource: {
                resourceType: 'Composition',
                id: 'sbar',
                status: 'preliminary',
                type: { text: 'Patient-supplied SBAR handoff' },
                title: 'Patient-supplied SBAR handoff',
                section: [
                  { title: 'Situation', text: { div: payload.sbar.en.situation, status: 'generated' } },
                  { title: 'Background', text: { div: payload.sbar.en.background, status: 'generated' } },
                  { title: 'Assessment', text: { div: payload.sbar.en.assessment, status: 'generated' } },
                  { title: 'Request', text: { div: payload.sbar.en.request, status: 'generated' } },
                ],
              },
            },
          ]
        : []),
    ],
    disclaimer: HANDOFF_DISCLAIMER,
  }
}

function hash(text: string) {
  let h = 0
  for (let i = 0; i < text.length; i++) h = (h << 5) - h + text.charCodeAt(i) | 0
  return h
}

/** Bilingual labels for the handoff viewer. */
export const HANDOFF_COPY = {
  en: {
    title: 'Clinic Handoff Summary',
    badge: 'Patient-supplied handoff · read-only',
    expires: 'Link expires in',
    expired: 'This handoff link has expired.',
    revoked: 'The family ended this share.',
    notFound: 'This handoff link is not available.',
    urgency: 'Triage urgency (patient-reported)',
    chiefComplaint: 'Chief complaint',
    onset: 'Onset & duration',
    history: 'What happened',
    safety: 'Medications, allergies & red-flag check',
    redFlags: 'Red-flag check',
    noFlags: 'No safety flags were checked by the family.',
    allergies: 'Known allergies',
    meds: 'Meds / home care tried',
    conditions: 'Chronic conditions',
    temp: 'Temperature',
    vitals: 'Vitals',
    sbar: 'SBAR handoff',
    situation: 'Situation',
    background: 'Background',
    assessment: 'Assessment',
    request: 'Request',
    questions: 'Questions for the clinician',
    photos: 'Photos shared by the family',
    copy: 'Copy SBAR for chart',
    copied: 'Copied for chart',
    print: 'Print',
    exportFhir: 'Export JSON (FHIR-style)',
    back: 'Open PediTalk',
    disclaimer: HANDOFF_DISCLAIMER,
    none: 'Not provided',
    generated: 'Generated',
    redFlagsAtHome: 'Red flags to watch at home',
    redFlagInstruction:
      'Go to the ER or call 911 now for trouble breathing, blue lips, a seizure, fainting, or a child who is hard to wake.',
    parentSummary: 'Parent summary · plain English',
    parentIntro: 'Calm, plain-English handoff for the family',
    copyFull: 'Copy Full Intake',
    copiedFull: 'Full intake copied',
    readiness: 'Visit readiness',
  },
  es: {
    title: 'Resumen de entrega para la clínica',
    badge: 'Entrega del paciente · solo lectura',
    expires: 'El enlace vence en',
    expired: 'Este enlace de entrega venció.',
    revoked: 'La familia terminó de compartir.',
    notFound: 'Este enlace de entrega no está disponible.',
    urgency: 'Urgencia (reportada por el paciente)',
    chiefComplaint: 'Motivo principal',
    onset: 'Inicio y duración',
    history: 'Qué ocurrió',
    safety: 'Medicamentos, alergias y señales de riesgo',
    redFlags: 'Verificación de señales de riesgo',
    noFlags: 'La familia no marcó señales de seguridad.',
    allergies: 'Alergias conocidas',
    meds: 'Medicamentos / cuidado en casa',
    conditions: 'Condiciones crónicas',
    temp: 'Temperatura',
    vitals: 'Signos vitales',
    sbar: 'Entrega SBAR',
    situation: 'Situación',
    background: 'Antecedentes',
    assessment: 'Evaluación',
    request: 'Solicitud',
    questions: 'Preguntas para el clínico',
    photos: 'Fotos compartidas por la familia',
    copy: 'Copiar SBAR para el expediente',
    copied: 'Copiado para el expediente',
    print: 'Imprimir',
    exportFhir: 'Exportar JSON (estilo FHIR)',
    back: 'Abrir PediTalk',
    disclaimer: HANDOFF_DISCLAIMER,
    none: 'No proporcionado',
    generated: 'Generado',
    redFlagsAtHome: 'Señales de riesgo a vigilar en casa',
    redFlagInstruction:
      'Vaya a urgencias o llame al 911 ahora si hay dificultad para respirar, labios azules, convulsión, desmayo o el niño es difícil de despertar.',
    parentSummary: 'Resumen para padres · lenguaje claro',
    parentIntro: 'Entrega clara para la familia',
    copyFull: 'Copiar registro completo',
    copiedFull: 'Registro completo copiado',
    readiness: 'Preparación de la visita',
  },
} as const

export function translateHandoffFreeText(value: string, lang: Language) {
  return lang === 'es' ? translateText(value) : value
}
