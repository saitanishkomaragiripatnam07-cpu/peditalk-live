import type { PassData } from './pass-types'

export type Scenario = {
  id: string
  label: string
  tag: string
  note: string
  pass: PassData
}

function withNow(pass: PassData): PassData {
  const now = new Date()
  return {
    ...pass,
    categories: pass.categories ? [...pass.categories] : undefined,
    customSymptoms: pass.customSymptoms ? [...pass.customSymptoms] : undefined,
    redFlags: pass.redFlags ? [...pass.redFlags] : undefined,
    date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
  }
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'fever-ear',
    label: 'Fever & Ear Pain (Age 4)',
    tag: 'Routine / Same-Day Sick Visit',
    note: 'Moderate impact · ear pain with fever for 2 days',
    pass: {
      patientName: 'Liam Rivera',
      age: '4',
      weight: '35 lbs',
      relationship: 'Child',
      concern: 'Fever & Cold',
      categories: ['Fever & Cold'],
      customSymptoms: ['Right ear pain'],
      description:
        'Fever 101.8°F for 2 days with right ear pain. Pulling at the right ear, drinking fluids, sleeping poorly. No breathing trouble.',
      duration: 'A day or two',
      course: 'Staying the same',
      triggers: 'Lying flat, bedtime',
      relievers: 'Ibuprofen, cool fluids',
      severity: 5,
      redFlags: ['Fever (100.4°F+)'],
      temperature: '101.8°F',
      medsTried: 'Ibuprofen 100 mg at 8:00 AM',
      allergies: 'None known',
      conditions: 'None',
      visitGoal: 'Rule out infection',
      question: 'Could this be an ear infection, and does he need antibiotics?',
      extraQuestion: 'What signs mean we should come back tomorrow?',
      vitals: 'HR 104 · RR 22 · T 101.8°F · SpO2 98%',
      triageChoice: 'routine',
      passId: 'PT-FEVER4',
      date: 'Today',
      time: '9:40 AM',
    },
  },
  {
    id: 'fatigue-dizzy',
    label: 'Persistent Fatigue & Dizziness (Age 16)',
    tag: 'High Urgency / Labs Discussion',
    note: 'Severe impact · 3 weeks of fatigue with dizziness',
    pass: {
      patientName: 'Maya Patel',
      age: '16',
      weight: '118 lbs',
      relationship: 'Self / Teen',
      concern: 'Sleep & Fatigue',
      categories: ['Sleep & Fatigue', 'Headaches & Pain'],
      customSymptoms: ['Dizziness when standing up'],
      description:
        'Tired for 3 weeks and dizzy when standing up. Heavy periods. Sleeping 9 hours and still exhausted. Missed 2 days of school.',
      duration: 'A few weeks+',
      course: 'Getting worse',
      triggers: 'Standing up fast, long school days',
      relievers: 'Water, lying down',
      severity: 8,
      redFlags: ['Dizziness / fainting', 'Missed school or practice'],
      temperature: '98.4°F',
      medsTried: 'Ibuprofen 200 mg yesterday, iron supplement once',
      allergies: 'Penicillin',
      conditions: 'None',
      visitGoal: 'Check if tests or labs are needed',
      question: 'Is this iron deficiency, and do we need blood tests?',
      extraQuestion: 'When should we call if the dizziness gets worse?',
      vitals: 'HR 92 · RR 16 · BP 104/68 · SpO2 99%',
      triageChoice: 'nurse',
      passId: 'PT-FATIG16',
      date: 'Today',
      time: '8:15 AM',
    },
  },
  {
    id: 'wheeze-er',
    label: 'Wheezing & Retractions (Age 2)',
    tag: 'ER Triage Red-Flag Example',
    note: 'Emergency signs · breathing difficulty and dehydration risk',
    pass: {
      patientName: 'Noah Chen',
      age: '2',
      weight: '28 lbs',
      relationship: 'Child',
      concern: 'Fever & Cold',
      categories: ['Fever & Cold'],
      customSymptoms: ['Wheezing', 'Retractions between ribs'],
      description:
        "Struggling to breathe with wheezing and retractions between the ribs. Started 2 hours ago after a cold; getting worse. Can't keep fluids down.",
      duration: 'A day or two',
      course: 'Getting worse',
      triggers: 'Crying, lying flat',
      relievers: 'Albuterol inhaler 2 puffs at 9:00 AM',
      severity: 9,
      redFlags: ['Trouble breathing', 'Can’t keep fluids down', 'Fever (100.4°F+)'],
      temperature: '100.9°F',
      medsTried: 'Albuterol inhaler 2 puffs at 9:00 AM',
      allergies: 'None known',
      conditions: 'None',
      visitGoal: 'Peace of mind & next steps',
      question: 'Does he need oxygen or ER treatment?',
      extraQuestion: 'What should we do on the way to the ER?',
      vitals: 'HR 142 · RR 38 · T 100.9°F · SpO2 91%',
      triageChoice: '911',
      passId: 'PT-WHEEZ2',
      date: 'Today',
      time: '11:05 AM',
    },
  },
]

export function getScenario(id: string): Scenario {
  return SCENARIOS.find((item) => item.id === id) ?? SCENARIOS[0]
}

/** Current-date copy of a scenario for importing into the workspace. */
export function makeScenarioPass(id: string): PassData {
  return withNow(getScenario(id).pass)
}
