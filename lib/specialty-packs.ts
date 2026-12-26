'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'

export type SpecialtyPack = {
  id: string
  name: string
  group: string
  focus: string
  questions: string[]
  /** True for departments built by the user. */
  custom?: boolean
}

export const SPECIALTY_GROUPS = [
  'Primary Care',
  'Pediatrics',
  'Emergency & Urgent Care',
  'Internal Medicine',
  'Surgery',
  'Women’s Health',
  'Mental Health',
  'Heart & Vascular',
  'Brain & Nerves',
  'Bones & Joints',
  'Ear, Nose & Throat',
  'Eyes',
  'Skin',
  'Digestive & Liver',
  'Lungs & Sleep',
  'Hormones & Diabetes',
  'Kidneys & Urinary',
  'Cancer Care',
  'Blood & Immune',
  'Imaging & Radiology',
  'Anesthesia & Critical Care',
  'Rehabilitation',
  'Dental & Oral',
  'Other',
] as const

function pack(
  id: string,
  name: string,
  group: string,
  focus: string,
  questions: string[],
): SpecialtyPack {
  return { id, name, group, focus, questions }
}

export const SPECIALTY_DIRECTORY: SpecialtyPack[] = [
  // Primary Care
  pack('family-medicine', 'Family Medicine', 'Primary Care', 'Whole-family preventive care, chronic problems, and referrals.', [
    'What tests or screening do I need at this age?',
    'What should I watch for at home before the next visit?',
  ]),
  pack('internal-medicine', 'Internal Medicine', 'Internal Medicine', 'Adult preventive care and complex chronic conditions.', [
    'Which of my medicines still help me?',
    'What is my target for this condition?',
  ]),
  pack('preventive-medicine', 'Preventive Medicine', 'Primary Care', 'Screening, vaccines, and health risk counseling.', [
    'Which vaccines or screenings are due for me?',
    'What lifestyle change gives me the most benefit?',
  ]),

  // Pediatrics
  pack('general-pediatrics', 'General Pediatrics', 'Pediatrics', 'Growth, development, vaccines, and common childhood illness.', [
    'Is this normal for my child’s age?',
    'When should we come back for a checkup?',
  ]),
  pack('pediatric-urgent-care', 'Pediatric Urgent Care', 'Pediatrics', 'Same-day care for fevers, rashes, injuries, and infections.', [
    'Does my child need tests or medicine today?',
    'What signs mean we should go to the ER?',
  ]),
  pack('pediatric-cardiology', 'Pediatric Cardiology', 'Pediatrics', 'Heart murmurs, chest pain, and heart rhythm in children.', [
    'Does my child need an echocardiogram?',
    'Which sports are safe for my child?',
  ]),
  pack('pediatric-neurology', 'Pediatric Neurology', 'Pediatrics', 'Seizures, headaches, tics, and development concerns.', [
    'What triggers these episodes?',
    'Which tests can rule out a serious cause?',
  ]),
  pack('pediatric-orthopedics', 'Pediatric Orthopedics', 'Pediatrics', 'Growth plates, fractures, and sports injuries in children.', [
    'Could this involve a growth plate?',
    'When is it safe to return to play?',
  ]),
  pack('nicu-newborn', 'Newborn & NICU Follow-Up', 'Pediatrics', 'Newborn feeding, jaundice, growth, and early development.', [
    'Is feeding and weight gain on track?',
    'Which milestones should we watch for next?',
  ]),
  pack('adolescent-medicine', 'Adolescent Medicine', 'Pediatrics', 'Teen physical and mental health, sleep, and school stress.', [
    'Is this common for a teenager?',
    'How do we talk about this at home?',
  ]),

  // Emergency & Urgent Care
  pack('emergency-medicine', 'Emergency Medicine', 'Emergency & Urgent Care', 'Acute injury and sudden illness in the ER.', [
    'What tests do we need right now?',
    'What signs mean we should come back?',
  ]),
  pack('pediatric-emergency', 'Pediatric Emergency Medicine', 'Emergency & Urgent Care', 'Emergency care for infants, children, and teens.', [
    'Should my child be admitted or sent home?',
    'What warning signs should we watch tonight?',
  ]),
  pack('trauma', 'Trauma Surgery', 'Emergency & Urgent Care', 'Serious injury and accident care.', [
    'What injuries need follow-up?',
    'How long until normal activity returns?',
  ]),
  pack('poison-control', 'Toxicology & Poison Control', 'Emergency & Urgent Care', 'Exposures to medicines, chemicals, and bites.', [
    'What symptoms should we watch for after exposure?',
    'Do we need a blood test?',
  ]),

  // Surgery
  pack('general-surgery', 'General Surgery', 'Surgery', 'Hernia, gallbladder, appendix, and abdominal surgery.', [
    'Is surgery needed now or can we wait?',
    'What does recovery look like?',
  ]),
  pack('orthopedic-surgery', 'Orthopedic Surgery', 'Bones & Joints', 'Bone, joint, tendon, and sports injuries.', [
    'Do I need an X-ray or MRI?',
    'How long will healing take?',
  ]),
  pack('neurosurgery', 'Neurosurgery', 'Brain & Nerves', 'Brain and spine surgery, back pain, and head injury.', [
    'Is imaging needed?',
    'Which symptoms mean I should call right away?',
  ]),
  pack('cardiac-surgery', 'Cardiac Surgery', 'Heart & Vascular', 'Heart surgery planning and recovery.', [
    'What are the risks and benefits of surgery?',
    'What is recovery like week by week?',
  ]),
  pack('plastic-surgery', 'Plastic & Reconstructive Surgery', 'Surgery', 'Scars, birthmarks, and reconstructive procedures.', [
    'When is the right age for this procedure?',
    'What will the scar look like?',
  ]),
  pack('urology', 'Urology', 'Kidneys & Urinary', 'Urinary tract, kidney stones, and bladder problems.', [
    'Do I need a urine test or scan?',
    'What can I do at home to prevent this?',
  ]),
  pack('gynecology-surgery', 'Gynecologic Surgery', 'Women’s Health', 'Fibroids, cysts, and pelvic surgery.', [
    'Which treatment options fit my case?',
    'How will this affect fertility?',
  ]),

  // Women's Health
  pack('obstetrics', 'Obstetrics & Prenatal Care', 'Women’s Health', 'Pregnancy care, labor, and postpartum health.', [
    'Which screenings are due this trimester?',
    'Which symptoms mean I should call right away?',
  ]),
  pack('gynecology', 'Gynecology', 'Women’s Health', 'Periods, contraception, and pelvic health.', [
    'Is this cycle normal?',
    'Which birth control option fits me?',
  ]),
  pack('fertility', 'Fertility & Reproductive Medicine', 'Women’s Health', 'Fertility testing and reproductive care.', [
    'Which tests should we start with?',
    'What are our next steps and timeline?',
  ]),

  // Mental Health
  pack('pediatric-psychiatry', 'Child & Adolescent Psychiatry', 'Mental Health', 'Anxiety, mood, ADHD, and behavior in children and teens.', [
    'What is the diagnosis and what are the options?',
    'How do we watch for side effects?',
  ]),
  pack('psychiatry', 'Psychiatry', 'Mental Health', 'Mood, anxiety, and medication management for adults.', [
    'Is medicine right for me, and which one?',
    'What should I do in a crisis?',
  ]),
  pack('psychology', 'Psychology & Therapy', 'Mental Health', 'Talk therapy, testing, and coping skills.', [
    'How many sessions might I need?',
    'What skills should I practice between sessions?',
  ]),
  pack('sleep-medicine', 'Sleep Medicine', 'Lungs & Sleep', 'Sleep apnea, insomnia, and daytime sleepiness.', [
    'Do I need a sleep study?',
    'What does safe sleep treatment look like?',
  ]),

  // Heart & Vascular
  pack('cardiology', 'Cardiology', 'Heart & Vascular', 'Blood pressure, chest pain, and heart rhythm.', [
    'Do I need an ECG, echo, or stress test?',
    'Which warning signs mean I should call 911?',
  ]),
  pack('electrophysiology', 'Cardiac Electrophysiology', 'Heart & Vascular', 'Heart rhythm problems and pacing devices.', [
    'What triggers my palpitations?',
    'Do I need a monitor or procedure?',
  ]),
  pack('vascular-surgery', 'Vascular Surgery', 'Heart & Vascular', 'Arteries, veins, and circulation problems.', [
    'Is my circulation safe for now?',
    'Do I need an ultrasound?',
  ]),

  // Brain & Nerves
  pack('neurology', 'Neurology', 'Brain & Nerves', 'Headaches, seizures, numbness, and balance.', [
    'Do I need an MRI or EEG?',
    'Which symptoms mean I should go to the ER?',
  ]),
  pack('stroke', 'Stroke & Vascular Neurology', 'Brain & Nerves', 'Stroke risk, recovery, and TIA follow-up.', [
    'What is my stroke risk and how do I lower it?',
    'What signs mean a stroke is happening now?',
  ]),

  // ENT
  pack('ent', 'Otolaryngology (ENT)', 'Ear, Nose & Throat', 'Ears, sinuses, tonsils, voice, and sleep breathing.', [
    'Do I need a hearing test or scope?',
    'Would surgery help my symptoms?',
  ]),
  pack('audiology', 'Audiology', 'Ear, Nose & Throat', 'Hearing loss, tubes, and hearing aids.', [
    'Is my hearing loss temporary or permanent?',
    'Which hearing support fits me?',
  ]),

  // Eyes
  pack('ophthalmology', 'Ophthalmology', 'Eyes', 'Vision, eye pressure, and eye disease.', [
    'Is my vision change urgent?',
    'How often should I have an eye exam?',
  ]),
  pack('optometry', 'Optometry', 'Eyes', 'Glasses, contact lenses, and vision checks.', [
    'Do I need new glasses or contacts?',
    'What can I do to slow my vision changes?',
  ]),

  // Skin
  pack('dermatology', 'Dermatology', 'Skin', 'Rashes, acne, moles, and skin infections.', [
    'Does this skin change need a biopsy?',
    'How do I use this cream correctly?',
  ]),
  pack('pediatric-dermatology', 'Pediatric Dermatology', 'Skin', 'Eczema, birthmarks, and childhood rashes.', [
    'Is this rash contagious?',
    'What skin care routine should we use?',
  ]),

  // Digestive
  pack('gastroenterology', 'Gastroenterology', 'Digestive & Liver', 'Stomach, bowel, reflux, and liver problems.', [
    'Do I need an endoscopy or colonoscopy?',
    'Which foods or medicines should I change?',
  ]),
  pack('pediatric-gastroenterology', 'Pediatric Gastroenterology', 'Digestive & Liver', 'Tummy pain, reflux, and growth in children.', [
    'Do we need allergy or celiac testing?',
    'Which foods should we add or remove?',
  ]),
  pack('hepatology', 'Hepatology (Liver)', 'Digestive & Liver', 'Liver tests, fatty liver, and hepatitis.', [
    'What caused my liver tests to change?',
    'What changes protect my liver?',
  ]),

  // Lungs & Sleep
  pack('pulmonology', 'Pulmonology', 'Lungs & Sleep', 'Asthma, cough, and breathing problems.', [
    'Do I need breathing tests?',
    'What is my action plan for flare-ups?',
  ]),
  pack('pediatric-pulmonology', 'Pediatric Pulmonology', 'Lungs & Sleep', 'Childhood asthma, cough, and lung conditions.', [
    'Is my child’s breathing control plan working?',
    'Which inhaler technique should we check?',
  ]),
  pack('allergy-immunology', 'Allergy & Immunology', 'Blood & Immune', 'Allergies, asthma triggers, and immune problems.', [
    'Do I need allergy testing?',
    'What is my emergency plan for a severe reaction?',
  ]),

  // Hormones & Diabetes
  pack('endocrinology', 'Endocrinology', 'Hormones & Diabetes', 'Thyroid, growth, puberty, and hormone problems.', [
    'Which hormone tests do I need?',
    'What signs mean my dose needs to change?',
  ]),
  pack('pediatric-endocrinology', 'Pediatric Endocrinology', 'Hormones & Diabetes', 'Growth, puberty, and pediatric diabetes.', [
    'Is my child’s growth or puberty on track?',
    'What are the next steps for testing?',
  ]),
  pack('diabetes', 'Diabetes & Metabolism', 'Hormones & Diabetes', 'Type 1 and Type 2 diabetes and blood sugar care.', [
    'What is my blood sugar target?',
    'How do we adjust my medicine safely?',
  ]),

  // Kidneys & Urinary
  pack('nephrology', 'Nephrology', 'Kidneys & Urinary', 'Kidney function, blood pressure, and kidney disease.', [
    'What is my kidney function now?',
    'Which medicines are safe for my kidneys?',
  ]),
  pack('pediatric-nephrology', 'Pediatric Nephrology', 'Kidneys & Urinary', 'Bedwetting, kidney reflux, and protein in urine.', [
    'Do we need an ultrasound or urine test?',
    'What signs mean we should call sooner?',
  ]),

  // Cancer Care
  pack('pediatric-oncology', 'Pediatric Oncology', 'Cancer Care', 'Childhood cancer diagnosis, treatment, and follow-up.', [
    'What is the treatment plan and timeline?',
    'Which side effects need an urgent call?',
  ]),
  pack('medical-oncology', 'Medical Oncology', 'Cancer Care', 'Cancer treatment, chemotherapy, and follow-up.', [
    'What are the goals of my treatment?',
    'Which side effects need urgent care?',
  ]),
  pack('radiation-oncology', 'Radiation Oncology', 'Cancer Care', 'Radiation therapy planning and side effects.', [
    'What does radiation therapy involve for me?',
    'Which skin or fatigue changes are normal?',
  ]),
  pack('hematology', 'Hematology', 'Blood & Immune', 'Anemia, clotting, and blood cell problems.', [
    'Do I need more blood tests or a referral?',
    'Which symptoms mean I should go to the ER?',
  ]),
  pack('rheumatology', 'Rheumatology', 'Bones & Joints', 'Juvenile arthritis, lupus, and autoimmune disease.', [
    'Which blood tests help confirm this?',
    'What are the risks and benefits of treatment?',
  ]),
  pack('infectious-disease', 'Infectious Disease', 'Blood & Immune', 'Recurring infections and complex infections.', [
    'Do we need cultures or more testing?',
    'How long should treatment continue?',
  ]),

  // Imaging & Radiology
  pack('radiology', 'Radiology & Imaging', 'Imaging & Radiology', 'X-ray, ultrasound, CT, and MRI questions.', [
    'Does this scan need contrast?',
    'When will the results be ready?',
  ]),

  // Anesthesia & Critical Care
  pack('anesthesiology', 'Anesthesiology', 'Anesthesia & Critical Care', 'Anesthesia planning and pain control.', [
    'Which anesthesia option is safest for me?',
    'What should I do before the procedure?',
  ]),
  pack('critical-care', 'Critical Care (ICU)', 'Anesthesia & Critical Care', 'Intensive care and recovery after critical illness.', [
    'What is the plan for today?',
    'What are the goals for recovery?',
  ]),
  pack('pain-medicine', 'Pain Medicine', 'Rehabilitation', 'Chronic pain and safe pain treatment.', [
    'Which treatment options fit my pain?',
    'How do we track whether treatment works?',
  ]),
  pack('palliative-care', 'Palliative & Supportive Care', 'Other', 'Comfort, symptom relief, and goals of care.', [
    'What support is available for our family?',
    'What does comfort-focused care include?',
  ]),

  // Rehabilitation
  pack('physical-therapy', 'Physical Therapy', 'Rehabilitation', 'Movement, strength, and injury recovery.', [
    'Which exercises should I do at home?',
    'How long until I can return to normal activity?',
  ]),
  pack('occupational-therapy', 'Occupational Therapy', 'Rehabilitation', 'Daily skills, sensory needs, and hand function.', [
    'Which daily skills should we practice?',
    'What equipment would help at home?',
  ]),
  pack('speech-therapy', 'Speech-Language Therapy', 'Rehabilitation', 'Speech, language, and swallowing.', [
    'Is my child’s speech on track?',
    'What practice helps between sessions?',
  ]),
  pack('sports-medicine', 'Sports Medicine', 'Bones & Joints', 'Athletic injuries, concussion, and return to play.', [
    'When is it safe to return to play?',
    'Which exercises prevent another injury?',
  ]),

  // Dental & Oral
  pack('pediatric-dentistry', 'Pediatric Dentistry', 'Dental & Oral', 'Cavities, teeth alignment, and mouth injuries.', [
    'Does my child need a filling or sealant?',
    'When should we see an orthodontist?',
  ]),
  pack('oral-surgery', 'Oral & Maxillofacial Surgery', 'Dental & Oral', 'Wisdom teeth, jaw, and mouth surgery.', [
    'Do my wisdom teeth need to come out?',
    'What does recovery involve?',
  ]),
]

const CUSTOM_KEY = 'peditalk:custom-departments'
const EMPTY: SpecialtyPack[] = []
let customMemory: SpecialtyPack[] | null = null
const listeners = new Set<() => void>()

function parseCustom(raw: unknown): SpecialtyPack[] {
  if (!Array.isArray(raw)) return EMPTY
  const clean: SpecialtyPack[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const value = item as Record<string, unknown>
    const name = typeof value.name === 'string' ? value.name.trim().slice(0, 60) : ''
    if (!name) continue
    clean.push({
      id: typeof value.id === 'string' && value.id ? value.id.slice(0, 80) : `custom-${clean.length + 1}`,
      name,
      group: typeof value.group === 'string' && value.group.trim() ? value.group.trim().slice(0, 60) : 'Other',
      focus: typeof value.focus === 'string' ? value.focus.trim().slice(0, 160) : '',
      questions: Array.isArray(value.questions)
        ? value.questions
            .filter((q): q is string => typeof q === 'string')
            .map((q) => q.trim().slice(0, 180))
            .filter(Boolean)
            .slice(0, 6)
        : [],
      custom: true,
    })
  }
  return clean
}

function readCustom(): SpecialtyPack[] {
  if (typeof window === 'undefined') return EMPTY
  if (customMemory) return customMemory
  try {
    customMemory = parseCustom(JSON.parse(window.localStorage.getItem(CUSTOM_KEY) ?? 'null'))
  } catch {
    customMemory = EMPTY
  }
  return customMemory
}

function writeCustom(next: SpecialtyPack[]) {
  customMemory = next
  try {
    window.localStorage.setItem(CUSTOM_KEY, JSON.stringify(next))
  } catch {
    /* storage can be unavailable */
  }
  listeners.forEach((listener) => listener())
}

function subscribeCustom(listener: () => void) {
  listeners.add(listener)
  if (typeof window === 'undefined') return () => listeners.delete(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === CUSTOM_KEY) {
      customMemory = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export type CustomDepartmentInput = {
  name: string
  group: string
  focus: string
  questions: string[]
}

export function useSpecialtyPacks() {
  const custom = useSyncExternalStore(subscribeCustom, readCustom, () => EMPTY)

  const all = useMemo<SpecialtyPack[]>(() => [...SPECIALTY_DIRECTORY, ...custom], [custom])

  const addDepartment = useCallback((input: CustomDepartmentInput): string => {
    const name = input.name.trim().slice(0, 60)
    if (!name) return ''
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'department'
    const id = `custom-${slug}-${Date.now().toString(36)}`
    const next: SpecialtyPack = {
      id,
      name,
      group: input.group.trim() || 'Other',
      focus: input.focus.trim().slice(0, 160),
      questions: input.questions
        .map((q) => q.trim().slice(0, 180))
        .filter(Boolean)
        .slice(0, 6),
      custom: true,
    }
    writeCustom([...readCustom(), next])
    return id
  }, [])

  const removeDepartment = useCallback((id: string) => {
    writeCustom(readCustom().filter((item) => item.id !== id))
  }, [])

  return { all, custom, addDepartment, removeDepartment }
}

export function findSpecialty(id: string, list: SpecialtyPack[] = SPECIALTY_DIRECTORY): SpecialtyPack | null {
  if (!id) return null
  return list.find((item) => item.id === id) ?? null
}
