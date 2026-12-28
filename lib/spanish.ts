'use client'

import type { PassData } from './pass-types'
import { getAllConcerns } from './pass-types'
import { getUrgencyMeta } from './share-link'

export type Language = 'en' | 'es'

/** Exact-label medical Spanish for the fixed PediTalk vocabulary. */
const LABELS: Record<string, string> = {
  // Concern categories
  'Sleep & Fatigue': 'Sueño y fatiga',
  'Headaches & Pain': 'Dolores de cabeza y dolor',
  'Fever & Cold': 'Fiebre y resfriado',
  'Stress & Focus': 'Estrés y concentración',
  'Sports & Joints': 'Deportes y articulaciones',
  'Skin & Allergies': 'Piel y alergias',
  'Stomach & Digestion': 'Estómago y digestión',
  'Vaccines & Growth': 'Vacunas y crecimiento',
  // Durations
  'A day or two': 'Uno o dos días',
  'About a week': 'Aproximadamente una semana',
  'A few weeks+': 'Varias semanas o más',
  'Comes and goes': 'Va y viene',
  // Course / pattern
  'Getting worse': 'Empeorando',
  'Staying the same': 'Sin cambios',
  'Slightly improving': 'Mejorando un poco',
  'Comes & goes': 'Va y viene',
  // Safety flags
  'Fever (100.4°F+)': 'Fiebre (100.4°F o más)',
  'Trouble breathing': 'Dificultad para respirar',
  'Can’t keep fluids down': 'No puede retener líquidos',
  'Dizziness / fainting': 'Mareo / desmayo',
  'Severe pain (hard to function)': 'Dolor intenso (dificulta las actividades)',
  'Spreading rash / swelling': 'Sarpullido o hinchazón que se extiende',
  'Head hit / sports injury': 'Golpe en la cabeza / lesión deportiva',
  'Missed school or practice': 'Faltó a la escuela o al entrenamiento',
  'Trouble sleeping / eating': 'Problemas para dormir o comer',
  // Visit goals
  'Rule out infection': 'Descartar una infección',
  'Pain / symptom relief plan': 'Plan para aliviar el dolor o los síntomas',
  'Check if tests or labs are needed': 'Ver si se necesitan pruebas o análisis',
  'School / sports clearance note': 'Nota de autorización para escuela o deportes',
  'Medication review': 'Revisión de medicamentos',
  'Peace of mind & next steps': 'Tranquilidad y próximos pasos',
  // Relationship
  'Self / Teen': 'Paciente / Adolescente',
  Child: 'Niño/a',
  'Family Member': 'Familiar',
  // Common allergy / medication words
  Penicillin: 'Penicilina',
  'None': 'Ninguna',
  'None reported': 'Ninguna reportada',
  Ibuprofen: 'Ibuprofeno',
  Acetaminophen: 'Acetaminofén',
  Amoxicillin: 'Amoxicilina',
}

const PHRASES: [RegExp, string][] = [
  [/trouble breathing|difficulty breathing/gi, 'dificultad para respirar'],
  [/sore throat/gi, 'dolor de garganta'],
  [/stomach ache|stomach pain|belly pain|tummy ache/gi, 'dolor de estómago'],
  [/headache|head pain/gi, 'dolor de cabeza'],
  [/ear pain|earache/gi, 'dolor de oído'],
  [/runny nose/gi, 'secreción nasal'],
  [/blocked nose|stuffy nose/gi, 'nariz tapada'],
  [/worse at night/gi, 'peor en la noche'],
  [/after sports|after activity/gi, 'después de hacer deporte'],
  [/started suddenly/gi, 'empezó de repente'],
  [/started after/gi, 'empezó después de'],
  [/spread to another area/gi, 'se extendió a otra zona'],
  [/since yesterday/gi, 'desde ayer'],
  [/for (\d+) days?/gi, 'por $1 días'],
  [/every (\d+) hours?/gi, 'cada $1 horas'],
  [/as needed/gi, 'según sea necesario'],
  [/can'?t keep fluids down/gi, 'no puede retener líquidos'],
  [/can'?t sleep/gi, 'no puede dormir'],
  [/not eating/gi, 'no está comiendo'],
  [/not drinking/gi, 'no está bebiendo'],
  [/vomiting|vomit/gi, 'vómito'],
  [/diarrhea/gi, 'diarrea'],
  [/constipation/gi, 'estreñimiento'],
  [/nausea/gi, 'náusea'],
  [/cough/gi, 'tos'],
  [/wheez(e|ing)/gi, 'sibilancias'],
  [/fever/gi, 'fiebre'],
  [/rash/gi, 'sarpullido'],
  [/hives/gi, 'urticaria'],
  [/itch(y|ing)/gi, 'picazón'],
  [/swelling|swollen/gi, 'hinchazón'],
  [/dizzy|dizziness/gi, 'mareo'],
  [/faint(ing)?/gi, 'desmayo'],
  [/tired|fatigue/gi, 'cansancio'],
  [/weakness|weak/gi, 'debilidad'],
  [/pain/gi, 'dolor'],
  [/swelling/gi, 'hinchazón'],
  [/sprain(ed)?/gi, 'esguince'],
  [/bleeding/gi, 'sangrado'],
  [/allergy|allergies/gi, 'alergia'],
  [/asthma/gi, 'asma'],
  [/days?/gi, 'días'],
  [/weeks?/gi, 'semanas'],
  [/months?/gi, 'meses'],
  [/morning/gi, 'mañana'],
  [/night/gi, 'noche'],
  [/school/gi, 'escuela'],
  [/sports/gi, 'deportes'],
]

/** Translate an exact known label, or fall back to best-effort phrase translation. */
export function translateKnown(label: string): string {
  const key = label.trim()
  if (!key) return label
  if (LABELS[key]) return LABELS[key]
  const caseInsensitive = Object.keys(LABELS).find((k) => k.toLowerCase() === key.toLowerCase())
  if (caseInsensitive) return LABELS[caseInsensitive]
  return translateText(label)
}

/** Best-effort phrase translation for user-typed text. Unknown words stay as written. */
export function translateText(input?: string): string {
  if (!input) return ''
  let out = input
  for (const [pattern, replacement] of PHRASES) {
    out = out.replace(pattern, replacement)
  }
  return out
}

export function translateUrgencyLabel(label: string): string {
  return label
    .replace(/HIGH URGENCY/i, 'URGENCIA ALTA')
    .replace(/MODERATE URGENCY/i, 'URGENCIA MODERADA')
    .replace(/LOW URGENCY/i, 'URGENCIA BAJA')
}

export const UI = {
  en: {
    brand: 'PediTalk Pass',
    age: 'Age',
    patient: 'Patient',
    primaryIssue: 'Primary issue',
    concerns: (n: number) => `Presenting concerns (${n})`,
    more: (n: number) => `+${n} more`,
    whatHappened: 'What happened',
    duration: 'Duration',
    pattern: 'Pattern',
    notSpecified: 'Not specified',
    allergy: 'Allergy',
    medsLogged: 'Meds logged',
    flags: (n: number) => `${n} flag${n === 1 ? '' : 's'}`,
    priorityQuestion: 'Priority question for doctor',
    goal: 'Goal',
    sbarTitle: '30-second SBAR script',
    situation: 'Situation',
    background: 'Background',
    assessment: 'Assessment',
    request: 'Request',
    vitals: 'Vitals',
    pinnedQuestions: 'Pinned questions',
    scan: 'SCAN FOR DOCTOR SUMMARY',
    scanHint: 'Opens the clean full-page report & printable clinic sheet.',
    needCareNow: 'Need Care Now?',
    hideCare: 'Hide Care Options',
    translatedNote: 'Spanish translation for the exam room. In an emergency, call 911.',
    redFlagsAtHome: 'Red flags to watch at home',
    redFlagInstruction: 'Go to the ER or call 911 now for trouble breathing, blue lips, a seizure, fainting, or a child who is hard to wake.',
    askDoctor: 'Questions to ask the doctor',
    trajectoryTitle: 'Symptom timeline',
    sbarLabel: 'SBAR note',
    soapLabel: 'SOAP note',
  },
  es: {
    brand: 'Pase PediTalk',
    age: 'Edad',
    patient: 'Paciente',
    primaryIssue: 'Problema principal',
    concerns: (n: number) => `Motivos de consulta (${n})`,
    more: (n: number) => `+${n} más`,
    whatHappened: 'Qué ocurrió',
    duration: 'Duración',
    pattern: 'Patrón',
    notSpecified: 'No especificado',
    allergy: 'Alergia',
    medsLogged: 'Medicamentos anotados',
    flags: (n: number) => `${n} señal${n === 1 ? '' : 'es'}`,
    priorityQuestion: 'Pregunta prioritaria para el médico',
    goal: 'Meta',
    sbarTitle: 'Guion SBAR de 30 segundos',
    situation: 'Situación',
    background: 'Antecedentes',
    assessment: 'Evaluación',
    request: 'Solicitud',
    vitals: 'Signos vitales',
    pinnedQuestions: 'Preguntas fijadas',
    scan: 'ESCANEE PARA EL RESUMEN MÉDICO',
    scanHint: 'Abre el informe completo y la hoja imprimible para la clínica.',
    needCareNow: '¿Necesita atención ahora?',
    hideCare: 'Ocultar opciones de atención',
    translatedNote: 'Traducción al español para el consultorio. En una emergencia, llame al 911.',
    redFlagsAtHome: 'Señales de riesgo a vigilar en casa',
    redFlagInstruction: 'Vaya a urgencias o llame al 911 ahora si hay dificultad para respirar, labios azules, convulsión, desmayo o el niño es difícil de despertar.',
    askDoctor: 'Preguntas para el médico',
    trajectoryTitle: 'Línea de tiempo de síntomas',
    sbarLabel: 'Nota SBAR',
    soapLabel: 'Nota SOAP',
  },
} as const

export type SpanishSbar = {
  situation: string
  background: string
  assessment: string
  request: string
  full: string
}

const LEVEL_ES: Record<string, string> = {
  high: 'alta',
  moderate: 'moderada',
  low: 'baja',
}

export function buildSpanishSbar(data: PassData): SpanishSbar {
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const concerns = getAllConcerns(data).map(translateKnown)
  const relationship = data.relationship ? translateKnown(data.relationship) : ''
  const duration = translateKnown(data.duration)
  const course = data.course ? translateKnown(data.course).toLowerCase() : ''

  const who = [data.patientName || 'Paciente', data.age ? `edad ${data.age}` : null, data.weight || null]
    .filter(Boolean)
    .join(', ')

  const situation = [
    `${who}${relationship ? ` (${relationship})` : ''}`,
    `consulta por ${concerns.join(', ') || 'un problema de salud'}`,
    `de ${duration}`,
    course ? `(${course})` : null,
    `— urgencia ${LEVEL_ES[urgency.level.toLowerCase()] ?? urgency.level.toLowerCase()} (${urgency.score}/10).`,
  ]
    .filter(Boolean)
    .join(' ')

  const background = [
    data.description ? `Refiere: ${translateText(data.description)}` : null,
    data.triggers ? `Empeora con ${translateText(data.triggers)}.` : null,
    data.relievers ? `Mejora con ${translateText(data.relievers)}.` : null,
    data.temperature ? `Temperatura ${data.temperature}.` : null,
    data.medsTried ? `Tomó ${translateText(data.medsTried)}.` : null,
    data.allergies ? `Alergias: ${translateText(data.allergies)}.` : null,
    data.conditions ? `Condiciones crónicas: ${translateText(data.conditions)}.` : null,
    data.vitals ? `Signos vitales: ${translateText(data.vitals)}.` : null,
  ]
    .filter(Boolean)
    .join(' ')

  const assessment = [
    `Cuadro referido por el paciente: ${concerns.join(', ') || 'consulta'} de ${duration}${course ? `, ${course}` : ''}.`,
    data.redFlags?.length
      ? `Señales de seguridad marcadas: ${data.redFlags.map(translateKnown).join(', ')}.`
      : 'No se marcaron señales de seguridad asociadas.',
    data.visitGoal ? `Meta de la visita: ${translateKnown(data.visitGoal)}.` : null,
    'Sin diagnóstico — este es un resumen educativo.',
  ]
    .filter(Boolean)
    .join(' ')

  const request = [
    `1) ${translateText(data.question)}`,
    data.extraQuestion ? `2) ${translateText(data.extraQuestion)}` : null,
    ...(data.pinnedQuestions ?? []).map((q, i) => `${i + (data.extraQuestion ? 3 : 2)}) ${translateText(q)}`),
    data.visitGoal ? `Meta: ${translateKnown(data.visitGoal)}.` : null,
  ]
    .filter(Boolean)
    .join(' ')

  return {
    situation,
    background: background || 'Sin antecedentes adicionales.',
    assessment,
    request,
    full: [
      `SBAR — ${data.patientName || 'Paciente'} · ${data.passId}`,
      `S (Situación): ${situation}`,
      `B (Antecedentes): ${background || 'Sin antecedentes adicionales.'}`,
      `A (Evaluación): ${assessment}`,
      `R (Solicitud): ${request}`,
    ].join('\n'),
  }
}
