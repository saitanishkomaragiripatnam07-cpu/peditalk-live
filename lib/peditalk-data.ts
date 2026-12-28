import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  Apple,
  Bone,
  Brain,
  Mic,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  Ear,
  HeartPulse,
  Moon,
  Repeat,
  Sparkles,
  Sun,
  Syringe,
  Thermometer,
  Wind,
} from 'lucide-react'

export type Choice = {
  id: string
  label: string
  hint: string
  icon: LucideIcon
}

export const concerns: Choice[] = [
  { id: 'sleep', label: 'Sleep & Fatigue', hint: 'Tired, wired, or dragging', icon: Moon },
  { id: 'head', label: 'Headaches & Pain', hint: 'Head, ears, or eyes', icon: Brain },
  { id: 'fever', label: 'Fever & Cold', hint: 'Hot, sniffly, or sore', icon: Thermometer },
  { id: 'stress', label: 'Stress & Focus', hint: 'Mood, worry, school', icon: HeartPulse },
  { id: 'sports', label: 'Sports & Joints', hint: 'Sprains, aches, practice', icon: Bone },
  { id: 'skin', label: 'Skin & Allergies', hint: 'Rash, itch, or hives', icon: Sparkles },
  { id: 'stomach', label: 'Stomach & Digestion', hint: 'Belly, nausea, appetite', icon: Apple },
  { id: 'vaccines', label: 'Vaccines & Growth', hint: 'Shots, height, checkups', icon: Syringe },
]

export const durations: Choice[] = [
  { id: 'days', label: 'A day or two', hint: 'Just started', icon: Sun },
  { id: 'week', label: 'About a week', hint: 'Not going away', icon: CalendarDays },
  { id: 'weeks', label: 'A few weeks+', hint: 'Sticking around', icon: CalendarRange },
  { id: 'onoff', label: 'Comes and goes', hint: 'On and off', icon: Repeat },
]

export const questions: Choice[] = [
  { id: 'normal', label: 'Is this normal for my age?', hint: 'Get context', icon: Ear },
  { id: 'worry', label: 'When should we worry?', hint: 'Know the red flags', icon: CalendarClock },
  { id: 'home', label: 'What can I do at home?', hint: 'Everyday fixes', icon: Moon },
  { id: 'test', label: 'Do I need any tests?', hint: 'Next steps', icon: Activity },
]

export type GuideTopic = {
  id: string
  label: string
  short: string
  icon: LucideIcon
  concernId?: string
  checks: string
  fact: string
  /** "What it usually feels like" — typical, non-urgent descriptions */
  feelsLike: string[]
  /** "Red flags that need urgent care today" */
  urgentFlags: string[]
  ask: string[]
  /** Safe home-comfort checklist */
  comfort: string[]
}

export const guideTopics: GuideTopic[] = [
  {
    id: 'head',
    label: 'Head & Ears',
    short: 'Ears, eyes, headaches',
    icon: Ear,
    concernId: 'head',
    checks: 'A light in the ear, a look at the eyes, and when the headache shows up.',
    fact: 'The tiniest bone in your body lives inside your ear.',
    feelsLike: [
      'Headache that builds slowly after school, screen time, or poor sleep',
      'Ear pressure or mild pain after a cold, with fluid behind the eardrum',
      'Dizziness that comes and goes when standing up fast or skipping meals',
      'Muffled hearing for a day or two after a cold',
    ],
    urgentFlags: [
      'Sudden, worst-ever headache, or one that wakes you from sleep',
      'Headache after a hit to the head, especially with vomiting or confusion',
      'Stiff neck with fever, or a rash that does not fade when pressed',
      'Ear pain with swelling, redness, or fluid draining from the ear',
      'New vision loss, double vision, or a head tilt with unsteady walking',
    ],
    ask: [
      'Could screens, sleep, or posture be part of this?',
      'Do I need a hearing or vision check?',
      'Which headache or ear signs mean we should come back right away?',
    ],
    comfort: [
      'Dim room, cool washcloth, and a quiet 20-minute rest',
      'Regular meals and water through the school day',
      'Screen breaks every 30–40 minutes',
      'Do not put cotton swabs or drops in the ear unless the doctor says so',
    ],
  },
  {
    id: 'throat',
    label: 'Throat & Sinuses',
    short: 'Tonsils, glands, congestion',
    icon: Mic,
    concernId: 'fever',
    checks: 'A quick “ahh,” a feel of the neck glands, and sometimes a strep swab.',
    fact: 'You swallow about 1,000 times a day without noticing.',
    feelsLike: [
      'Sore throat with runny nose, cough, or hoarse voice — usually a virus',
      'Swollen neck glands that are tender to touch during a cold',
      'Nasal congestion and pressure that clears over a week or two',
      'Mild soreness that feels better with warm fluids',
    ],
    urgentFlags: [
      'Drooling, trouble swallowing your own saliva, or a muffled voice',
      'Trouble opening the mouth or one-sided throat swelling',
      'Trouble breathing, or noisy breathing when awake',
      'Fever over 104°F (40°C) or fever that lasts more than 5 days',
      'Dark urine, no urine for 8+ hours, or cannot keep fluids down',
    ],
    ask: [
      'Is this more likely a virus or strep, and do we need a swab?',
      'When am I okay to be around people again?',
      'What fluids and comfort care should we try tonight?',
    ],
    comfort: [
      'Small sips of water, ice chips, or warm broth often',
      'Warm salt-water gargle for older kids and teens',
      'Cool mist humidifier and saline nasal spray',
      'Soft foods; avoid very acidic or crunchy foods until it eases',
    ],
  },
  {
    id: 'lungs',
    label: 'Lungs & Breathing',
    short: 'Cough, wheeze, oxygen',
    icon: Wind,
    concernId: 'fever',
    checks: 'Listens with a stethoscope, counts breaths, and may clip a pulse ox on a finger.',
    fact: 'The tiny air sacs in your lungs could cover half a tennis court.',
    feelsLike: [
      'Dry cough that lingers 1–3 weeks after a cold',
      'Wheeze or chest tightness that shows up with running or cold air',
      'Cough that is worse at night or after laughing hard',
      'Feeling tired and short of breath during sports compared with teammates',
    ],
    urgentFlags: [
      'Struggling to breathe, speaking in short words, or grunting',
      'Lips, tongue, or face turning blue or gray',
      'Ribs or skin pulling in with each breath (retractions)',
      'A rescue inhaler is not helping, or you need it more often than usual',
      'Fever with fast breathing or a cough that brings up blood',
    ],
    ask: [
      'Could this be asthma or allergies, and how do we test for it?',
      'Which breathing changes mean we should come back or call tonight?',
      'Should we make an asthma action plan for school and sports?',
    ],
    comfort: [
      'Sit upright and stay calm; slow breathing helps',
      'Keep the home smoke- and vape-free',
      'Use only the inhaler dose and spacer the doctor showed you',
      'Note what triggers it (exercise, cold air, dust, pets) before the visit',
    ],
  },
  {
    id: 'heart',
    label: 'Heart & Vitals',
    short: 'Pulse, pressure, temperature',
    icon: HeartPulse,
    checks: 'Heart rate, breathing, temperature, and blood pressure — the snapshot that opens the visit.',
    fact: 'A teen resting heart rate often sits between 60 and 100 beats a minute.',
    feelsLike: [
      'Heart rate that rises with fever, nerves, activity, or dehydration',
      'Feeling a fast heartbeat for a few seconds during exercise or stress',
      'Feeling lightheaded when standing up quickly in the morning',
      'Temperature up to 100.4°F (38°C) during a typical viral illness',
    ],
    urgentFlags: [
      'Chest pain with fainting, or chest pain with exercise',
      'Heart racing at rest with dizziness, sweats, or trouble breathing',
      'Blue lips or trouble breathing',
      'Fainting during sports, or a seizure',
      'Fever in a baby under 3 months (any temperature of 100.4°F or higher)',
    ],
    ask: [
      'Are these numbers typical for my age and weight?',
      'Should we recheck anything today, like blood pressure or pulse?',
      'What at-home signs would make you want to see us sooner?',
    ],
    comfort: [
      'Recheck resting vitals after 5 minutes of quiet sitting',
      'Offer water and a snack if you have been active or skipped a meal',
      'Rest and recheck a fever with the same thermometer and method',
      'Write down the time, reading, and how the person felt',
    ],
  },
  {
    id: 'stomach',
    label: 'Stomach & Digestion',
    short: 'Belly, appetite, bathroom',
    icon: Apple,
    concernId: 'stomach',
    checks: 'Where it hurts, what you ate, bathroom changes, and a gentle belly exam.',
    fact: 'Your stomach lining renews itself every few days.',
    feelsLike: [
      'Crampy belly pain with loose stools for a day or two',
      'Nausea or poor appetite during a cold or stressful week',
      'Constipation with hard stools and less than 3 bowel movements a week',
      'Reflux or fullness after big meals or late-night eating',
    ],
    urgentFlags: [
      'Blood in vomit or stool, or black sticky stool',
      'Severe belly pain with a hard, stiff belly, or pain in the lower right side',
      'Can’t keep fluids down for 8+ hours, or signs of dehydration',
      'Green (bile) vomiting, or vomiting after a head injury',
      'Sudden swelling of the belly or testicle with pain',
    ],
    ask: [
      'What should I eat or skip until this settles?',
      'Which belly signs mean we should call sooner?',
      'Could this be constipation, reflux, or something that needs a test?',
    ],
    comfort: [
      'Small, frequent sips of oral rehydration fluid',
      'Plain, bland foods as appetite returns; skip greasy or spicy meals',
      'Warm compress and gentle walking for cramps',
      'Track vomits, stools, and urine output for the doctor',
    ],
  },
  {
    id: 'sleep',
    label: 'Energy & Sleep',
    short: 'Tiredness, routines, focus',
    icon: Moon,
    concernId: 'sleep',
    checks: 'Bedtime, screens, food, and stress — sometimes plus a simple iron check.',
    fact: 'Teens naturally get sleepy later. The body clock really does shift.',
    feelsLike: [
      'Trouble falling asleep at night and hard mornings on school days',
      'Sleeping 9+ hours and still feeling tired in the afternoon',
      'Weekend catch-up sleep that shifts the whole schedule later',
      'Tiredness during a growth spurt or busy sports season',
    ],
    urgentFlags: [
      'Fainting or near-fainting, or chest pain with activity',
      'Unexplained weight loss or night sweats with fever',
      'Heavy periods with dizziness, pale skin, or breathlessness',
      'Not sleeping or eating for several days, or thoughts of self-harm',
      'Snoring with pauses in breathing or choking gasps at night',
    ],
    ask: [
      'How much sleep do I need at my age, and how do we reset my schedule?',
      'Is it worth checking my iron, thyroid, or other labs?',
      'Could a sleep study or sleep clinic evaluation help?',
    ],
    comfort: [
      'Same wake time every day, even on weekends (±1 hour)',
      'No screens 60 minutes before bed; charge the phone outside the room',
      'Morning daylight and breakfast within an hour of waking',
      'No caffeine after lunch; write worries down before bedtime',
    ],
  },
  {
    id: 'sports',
    label: 'Sports & Joints',
    short: 'Sprains, growth, aches',
    icon: Bone,
    concernId: 'sports',
    checks: 'Press, bend, and compare both sides, including the growth plates.',
    fact: 'You are slightly taller in the morning. The spine compresses through the day.',
    feelsLike: [
      'Ankle or wrist sprain that can bear some weight after rest and ice',
      'Muscle soreness 12–48 hours after a new or hard practice',
      'Aching knees or shins during a growth spurt',
      'Mild swelling that improves with rest and elevation',
    ],
    urgentFlags: [
      'Can’t put weight on it, or a limb looks bent or deformed',
      'Numbness, tingling, or pale/cold fingers or toes',
      'A “pop” with rapid swelling and a feeling of instability',
      'Head hit or spine injury with confusion, vomiting, or weakness',
      'Joint pain with fever, redness, and warmth',
    ],
    ask: [
      'When can I practice again, and what should I avoid first?',
      'Is this a sprain or a growth-plate issue?',
      'Do I need an X-ray, and do I need a school sports note?',
    ],
    comfort: [
      'RICE: rest, ice 15–20 minutes, compression, elevate',
      'Easy motion as pain allows; avoid “playing through” sharp pain',
      'Supportive shoes and a gradual return to practice',
      'Check with the doctor before using pain medicine to play through an injury',
    ],
  },
  {
    id: 'stress',
    label: 'Stress & Focus',
    short: 'Mood, worry, attention',
    icon: Brain,
    concernId: 'stress',
    checks: 'A few private questions about mood, school, and sleep. There are no wrong answers.',
    fact: 'The focus-and-planning part of the brain keeps wiring into the mid-20s.',
    feelsLike: [
      'Worry about school, tests, or friendships that comes and goes',
      'Trouble focusing when sleep is short or stress is high',
      'Irritable or withdrawn for a few days after a hard event',
      'Racing heart and butterflies before a presentation or game',
    ],
    urgentFlags: [
      'Thoughts of self-harm, suicide, or feeling unsafe — get help now (call or text 988 in the US)',
      'Not eating or sleeping for days, or refusing fluids',
      'Feeling unsafe at home or school, or bullying you cannot escape',
      'Hearing voices or believing things that are not real',
      'Panic with chest pain, fainting, or trouble breathing',
    ],
    ask: [
      'Is this everyday stress or something that needs more support?',
      'Who can I talk to between visits, and should I see a therapist?',
      'Could sleep, learning, or a medical issue be adding to this?',
    ],
    comfort: [
      'Name the feeling and one small next step (a 5-minute task)',
      'Protect sleep, food, and movement — they are the base of mood',
      'Tell one trusted adult how you feel',
      'Practice a slow 4-in, 6-out breath for 2 minutes before stressful moments',
    ],
  },
]

export type AgeBand = {
  id: 'infant' | 'child' | 'teen'
  label: string
  range: string
  heart: number
  heartRange: string
  breath: number
  breathRange: string
  sleep: number
  sleepRange: string
  heartMin: number
  heartMax: number
  breathMin: number
  breathMax: number
  sleepMin: number
  sleepMax: number
  waterOz: number
  waterMin: number
  waterMax: number
  waterLabel: string
}

export const ageBands: AgeBand[] = [
  {
    id: 'infant',
    label: 'Infant',
    range: 'Under 1',
    heart: 120,
    heartRange: '100–160',
    breath: 40,
    breathRange: '30–60',
    sleep: 14,
    sleepRange: '12–16 hrs',
    heartMin: 100,
    heartMax: 160,
    breathMin: 30,
    breathMax: 60,
    sleepMin: 12,
    sleepMax: 16,
    waterOz: 24,
    waterMin: 16,
    waterMax: 32,
    waterLabel: 'Milk / feeds (oz)',
  },
  {
    id: 'child',
    label: 'Child',
    range: 'About 6–12',
    heart: 90,
    heartRange: '70–110',
    breath: 22,
    breathRange: '18–30',
    sleep: 10,
    sleepRange: '9–12 hrs',
    heartMin: 70,
    heartMax: 110,
    breathMin: 18,
    breathMax: 30,
    sleepMin: 9,
    sleepMax: 12,
    waterOz: 40,
    waterMin: 32,
    waterMax: 48,
    waterLabel: 'Water (oz)',
  },
  {
    id: 'teen',
    label: 'Adolescent',
    range: '13–18',
    heart: 72,
    heartRange: '60–100',
    breath: 16,
    breathRange: '12–20',
    sleep: 9,
    sleepRange: '8–10 hrs',
    heartMin: 60,
    heartMax: 100,
    breathMin: 12,
    breathMax: 20,
    sleepMin: 8,
    sleepMax: 10,
    waterOz: 64,
    waterMin: 48,
    waterMax: 80,
    waterLabel: 'Water (oz)',
  },
]

export type QuizCategory = 'Sports Medicine' | 'Urgent vs. Routine Triage' | 'Dosing Safety' | 'Everyday Symptoms'

export const quizCategories: QuizCategory[] = [
  'Sports Medicine',
  'Urgent vs. Routine Triage',
  'Dosing Safety',
  'Everyday Symptoms',
]

export type CaseOption = {
  id: string
  label: string
  correct: boolean
  /** Why this choice is right or a trap */
  feedback: string
}

export type CaseCard = {
  id: string
  category: QuizCategory
  kicker: string
  /** Realistic patient context and vitals */
  context: string
  prompt: string
  options: CaseOption[]
  /** Clinical pearl */
  takeaway: string
}

export const caseCards: CaseCard[] = [
  {
    id: 'ankle',
    category: 'Sports Medicine',
    kicker: 'Sports · Ankle injury',
    context: '16-year-old soccer player · HR 92, RR 18, Temp 98.4°F · Left ankle swollen, can walk with a limp, no deformity.',
    prompt: 'A 16-year-old twists an ankle in soccer. They can walk, and it swells. What do you ask first?',
    options: [
      {
        id: 'tape',
        label: 'Can I tape it and play tomorrow?',
        correct: false,
        feedback: 'Trap: returning to play before checking a growing bone can turn a stable injury into a worse one.',
      },
      {
        id: 'plate',
        label: 'Could this involve a growth plate?',
        correct: true,
        feedback: 'Right: in teens, the growth plate is weaker than the ligament, so “just a sprain” needs that question.',
      },
      {
        id: 'mri',
        label: 'Do I need an MRI tonight?',
        correct: false,
        feedback: 'Trap: an MRI is rarely the first step. Exam findings and X-rays come first when needed.',
      },
    ],
    takeaway:
      'Growing bones often give at the growth plate before a ligament does. A foot that looks bent, numb, or unable to bear weight needs a same-day look.',
  },
  {
    id: 'run',
    category: 'Sports Medicine',
    kicker: 'Sports · Exercise breathing',
    context: '17-year-old runner · Pre-run HR 68, RR 14, SpO2 99% · Chest tightness only in the first 5 minutes of a run.',
    prompt: 'A 17-year-old gets chest tightness only in the first minutes of a run, then feels fine at rest.',
    options: [
      {
        id: 'push',
        label: 'Push through it to build stamina',
        correct: false,
        feedback: 'Trap: pushing through exercise-triggered chest symptoms can be dangerous and hides a treatable pattern.',
      },
      {
        id: 'asthma',
        label: 'Ask if this pattern fits exercise-related asthma',
        correct: true,
        feedback: 'Right: tightness that starts with exercise and eases with rest is a classic exercise-induced bronchospasm pattern.',
      },
      {
        id: 'ignore',
        label: 'Ignore it unless they pass out',
        correct: false,
        feedback: 'Trap: waiting for fainting is too late. Chest symptoms with exertion deserve evaluation now.',
      },
    ],
    takeaway:
      'Tightness that appears with exercise and eases with rest belongs in an asthma conversation. Chest pain with fainting is an emergency, not a practice question.',
  },
  {
    id: 'strep',
    category: 'Urgent vs. Routine Triage',
    kicker: 'Triage · Sore throat',
    context: '14-year-old · Temp 101.8°F, HR 94, RR 16 · Sore throat, fever, no cough. Classmate has strep.',
    prompt: 'A 14-year-old has fever and a sore throat, no cough. A classmate just had strep. Best next step?',
    options: [
      {
        id: 'antibiotics',
        label: 'Start antibiotics just in case',
        correct: false,
        feedback: 'Trap: unnecessary antibiotics do not treat viruses and add side effects and resistance risk.',
      },
      {
        id: 'swab',
        label: 'Ask for a strep swab before antibiotics',
        correct: true,
        feedback: 'Right: a rapid swab (with culture if negative in a child) confirms strep before treatment.',
      },
      {
        id: 'virus',
        label: 'No cough means it has to be a virus',
        correct: false,
        feedback: 'Trap: no cough raises strep likelihood; it does not rule strep in or out by itself.',
      },
    ],
    takeaway:
      'Most sore throats are viruses, and antibiotics do not treat those. A swab sorts strep from everything else in minutes.',
  },
  {
    id: 'infant-fever',
    category: 'Urgent vs. Routine Triage',
    kicker: 'Triage · Infant fever',
    context: '7-week-old infant · Temp 100.8°F (38.2°C) rectally, HR 152, RR 44 · Sleepy but feeding less than usual.',
    prompt: 'A parent messages: a 7-week-old has a temperature of 100.8°F. What is the right response?',
    options: [
      {
        id: 'wait',
        label: 'Watch at home for 24 hours and recheck',
        correct: false,
        feedback: 'Trap: any fever in a baby under 3 months needs same-day medical evaluation, not watchful waiting.',
      },
      {
        id: 'urgent',
        label: 'Same-day in-person evaluation now; ER if the baby looks unwell',
        correct: true,
        feedback: 'Right: young infants can look well while having a serious infection, so fever at this age is a same-day rule.',
      },
      {
        id: 'tylenol',
        label: 'Give acetaminophen and wait for the next well visit',
        correct: false,
        feedback: 'Trap: medicine may hide fever without treating the cause. Dosing and evaluation come from the clinician.',
      },
    ],
    takeaway:
      'Any temperature of 100.4°F (38°C) or higher in an infant under 3 months is an urgent same-day rule-out, even if the baby seems calm.',
  },
  {
    id: 'dosing-weight',
    category: 'Dosing Safety',
    kicker: 'Dosing · Fever medicine',
    context: '8-year-old · Weight 25 kg (55 lbs) · Temp 101.6°F, HR 96, RR 20 · Parent asks about ibuprofen.',
    prompt: 'A parent wants to give ibuprofen for fever. Which approach is safest?',
    options: [
      {
        id: 'weight',
        label: 'Dose 5–10 mg/kg by current weight and check the daily max',
        correct: true,
        feedback: 'Right: pediatric doses are weight-based. For 25 kg that is about 125–250 mg every 6–8 hours, max 40 mg/kg/day.',
      },
      {
        id: 'adult-half',
        label: 'Cut an adult 400 mg tablet in half',
        correct: false,
        feedback: 'Trap: adult tablets can be hard to split accurately and may still be too much or too little for the weight.',
      },
      {
        id: 'aspirin',
        label: 'Use aspirin because it lasts longer',
        correct: false,
        feedback: 'Trap: aspirin is avoided in children and teens with viral illness because of Reye syndrome risk.',
      },
    ],
    takeaway:
      'Weight drives pediatric dosing. Ibuprofen is 5–10 mg/kg every 6–8 hours (max 40 mg/kg/day) and is not used under 6 months or when dehydrated.',
  },
  {
    id: 'dosing-repeat',
    category: 'Dosing Safety',
    kicker: 'Dosing · Repeat dose timing',
    context: '13-year-old · Weight 50 kg · Took acetaminophen 500 mg at 8:00 AM. At 10:30 AM asks for another dose for headache.',
    prompt: 'What is the safest answer about another acetaminophen dose?',
    options: [
      {
        id: 'now',
        label: 'Take another 500 mg now — headaches need fast relief',
        correct: false,
        feedback: 'Trap: acetaminophen needs at least 4–6 hours between doses. Early repeats can add up to liver harm.',
      },
      {
        id: 'wait',
        label: 'Wait until at least 12:00 PM and keep a dose log under the daily max',
        correct: true,
        feedback: 'Right: 500 mg every 4–6 hours, with a max of 75 mg/kg/day (not over 4000 mg/day). At 50 kg that is 3750 mg/day.',
      },
      {
        id: 'double',
        label: 'Take 1000 mg next time to catch up',
        correct: false,
        feedback: 'Trap: doubling a dose does not speed relief and raises the risk of overdose, especially with combo cold medicines.',
      },
    ],
    takeaway:
      'Acetaminophen is 10–15 mg/kg every 4–6 hours, max 5 doses/24h and 75 mg/kg/day (≤ 4000 mg/day). Check combination cold products so ingredients are not duplicated.',
  },
  {
    id: 'headache',
    category: 'Everyday Symptoms',
    kicker: 'Everyday · Afternoon headaches',
    context: '13-year-old · HR 76, RR 16, Temp 98.6°F · Afternoon headaches after long homework blocks. No injury, not worst-ever.',
    prompt: 'A 13-year-old gets afternoon headaches after long homework blocks. No injury. Not the worst headache ever.',
    options: [
      {
        id: 'scan',
        label: 'Assume a brain scan is the next step',
        correct: false,
        feedback: 'Trap: stable, pattern-linked headaches without red flags do not routinely need imaging.',
      },
      {
        id: 'habits',
        label: 'Ask about screens, water, and posture first',
        correct: true,
        feedback: 'Right: hydration, sleep, screen time, and posture are the common drivers of recurring afternoon headaches.',
      },
      {
        id: 'daily',
        label: 'Take leftover pain medicine every day',
        correct: false,
        feedback: 'Trap: frequent pain medicine can cause rebound headaches. Daily use needs a doctor’s plan.',
      },
    ],
    takeaway:
      'Everyday headaches often track sleep, water, and screens. A sudden worst-ever headache, or one after a hit to the head, is a different and urgent conversation.',
  },
  {
    id: 'iron',
    category: 'Everyday Symptoms',
    kicker: 'Everyday · Fatigue',
    context: '15-year-old · HR 88, RR 16, Temp 98.4°F · Sleeps 9 hours but is exhausted. Heavy periods. Pale lips.',
    prompt: 'A 15-year-old sleeps 9 hours and is still exhausted. Periods are heavy. What is the sharp question?',
    options: [
      {
        id: 'more-sleep',
        label: 'Just sleep more and push through',
        correct: false,
        feedback: 'Trap: more sleep does not fix low iron stores or heavy bleeding. This pattern needs a cause.',
      },
      {
        id: 'ferritin',
        label: 'Is it worth checking iron stores?',
        correct: true,
        feedback: 'Right: heavy periods plus fatigue and pallor is a classic reason to check ferritin and a blood count.',
      },
      {
        id: 'energy-drink',
        label: 'Add an energy drink before school',
        correct: false,
        feedback: 'Trap: caffeine masks fatigue, disturbs sleep, and can worsen palpitations or dizziness.',
      },
    ],
    takeaway:
      'Tired plus heavy periods is a classic reason to ask about iron. Sleep still matters, and so does the lab your doctor chooses.',
  },
]

export type PlaybookPhase = {
  id: string
  title: string
  timeLabel: string
  startMin: number
  endMin: number | null
  body: string
  items: string[]
  urgent?: boolean
}

export const playbook: PlaybookPhase[] = [
  {
    id: 'night',
    title: 'The night before',
    timeLabel: 'Evening before · not timed',
    startMin: 0,
    endMin: 0,
    body: 'Write the one thing you want answered and open your Checkup Pass. Put a medicine list or school note with your keys if it matters.',
    items: [
      'Write your top question and check it is on the Checkup Pass',
      'List medicines, doses, and allergies with times',
      'Note triggers, relievers, and how the pattern changed',
      'Pack insurance card, medication list, and any school form',
    ],
  },
  {
    id: 'vitals',
    title: 'The first five minutes',
    timeLabel: 'Minutes 0:00–5:00',
    startMin: 0,
    endMin: 5,
    body: 'Vitals come first: heart rate, breathing, temperature, blood pressure. Ask which numbers are typical for this age.',
    items: [
      'Give your name and date of birth at check-in',
      'Share allergies and medicines before any exam or dose',
      'Ask: “Are these vitals typical for this age?”',
      'Hand over the Checkup Pass or show the QR summary',
    ],
  },
  {
    id: 'thirty',
    title: 'Say it in 30 seconds',
    timeLabel: 'Minutes 5:00–7:00',
    startMin: 5,
    endMin: 7,
    body: 'Name the problem, how long it has been there, and what makes it better or worse. Hand over the pass if the words feel hard.',
    items: [
      'Name the main problem in one sentence',
      'Say how long it has been going on and the pattern',
      'Share one trigger and one thing that helps',
      'State your priority question clearly',
    ],
  },
  {
    id: 'exam',
    title: 'During the exam',
    timeLabel: 'Minutes 7:00–12:00',
    startMin: 7,
    endMin: 12,
    body: 'Point to the spot. Mention sleep, food, sports, or stress if they touch the problem. Private questions with a teen are a normal part of the visit.',
    items: [
      'Point to where it hurts and describe what it feels like',
      'Mention sleep, food, sports, and stress if relevant',
      'Ask for a moment alone if you are a teen and have private questions',
      'Ask what the exam found and what it rules in or out',
    ],
  },
  {
    id: 'goodbye',
    title: 'Before the goodbye',
    timeLabel: 'Minutes 12:00–15:00',
    startMin: 12,
    endMin: 15,
    body: 'Repeat your question if the visit starts to wrap. Leave with one sentence: what to do, what to watch, and when to call.',
    items: [
      'Repeat your priority question if it is still unanswered',
      'Repeat back your plan: what to do, what to watch, when to call',
      'Confirm medicine dose, timing, and max daily amount',
      'Ask for a school or sports note if you need one',
      'Write down the follow-up date and any lab or test results',
    ],
  },
  {
    id: 'now',
    title: 'When to skip the playbook & seek urgent care',
    timeLabel: 'Any time — do not wait',
    startMin: 0,
    endMin: null,
    urgent: true,
    body: 'Trouble breathing, a limb that will not bear weight, a worst-ever headache, or thoughts of self-harm do not wait for a checklist. Call the doctor now, or 911.',
    items: [
      'Trouble breathing, blue lips, or ribs pulling in',
      'A limb that will not bear weight or looks bent',
      'Worst-ever headache, or head hit with vomiting or confusion',
      'Fever of 100.4°F or higher in a baby under 3 months',
      'Thoughts of self-harm — call or text 988 in the US, or 911',
    ],
  },
]

export type DecoderTerm = {
  term: string
  aka?: string
  meaning: string
}

export const decoderTerms: DecoderTerm[] = [
  {
    term: 'Otitis Media',
    aka: 'Middle ear infection',
    meaning:
      'Fluid and germs get trapped behind the eardrum, which can cause pain, pressure, or muffled hearing. It is very common in kids and often clears on its own or with antibiotics.',
  },
  {
    term: 'Febrile',
    aka: 'Having a fever',
    meaning:
      'Febrile simply means your body temperature is higher than normal, usually 100.4°F (38°C) or above. A fever is your immune system turning up the heat to fight off germs.',
  },
  {
    term: 'Growth Percentile',
    aka: 'Growth chart ranking',
    meaning:
      'It compares height or weight with 100 kids of the same age and sex — the 60th percentile means taller than 60 of them. Doctors care most about steady growth along your own curve, not the exact number.',
  },
  {
    term: 'Vital Signs',
    aka: 'Vitals',
    meaning:
      'Your basic body readings: temperature, heart rate, breathing rate, and blood pressure. Nurses check them first because they give a quick snapshot of how your body is doing.',
  },
  {
    term: 'Strep',
    aka: 'Strep throat',
    meaning:
      'A throat infection caused by bacteria, not a virus, so it is treated with antibiotics. A quick swab test can tell the difference in about 10 minutes.',
  },
  {
    term: 'Ferritin',
    aka: 'Iron storage',
    meaning:
      'Ferritin is a protein that stores iron, and a blood test for it shows how full your iron tank is. Low ferritin can explain feeling tired, cold, or out of breath.',
  },
  {
    term: 'BMI',
    aka: 'Body mass index',
    meaning:
      'A number calculated from height and weight, then compared on a chart for your age. It is a screening tool only, and doctors look at it alongside growth, activity, and health.',
  },
  {
    term: 'Viral Infection',
    aka: 'A virus',
    meaning:
      'An illness caused by a virus, like most colds and many coughs. Antibiotics do not work on viruses, so rest, fluids, and time are usually the treatment.',
  },
  {
    term: 'Inhaler',
    aka: 'Rescue or controller puffer',
    meaning:
      'A small device that delivers medicine straight to your lungs to open up airways. Rescue inhalers work fast for flare-ups, while controller inhalers are used daily to prevent them.',
  },
  {
    term: 'Growth Plates',
    aka: 'Physis',
    meaning:
      'Soft areas of cartilage near the ends of growing bones where new bone is made. They are weaker than ligaments, so teen sports injuries sometimes affect them first.',
  },
  {
    term: 'Tonsillitis',
    aka: 'Swollen tonsils',
    meaning:
      'Inflammation of the tonsils at the back of the throat, usually from a virus or strep. It can make swallowing painful and the tonsils look red or spotty.',
  },
  {
    term: 'Immunization',
    aka: 'Vaccine',
    meaning:
      'A shot or spray that trains your immune system to recognize a germ before you ever meet it. Checkups are when doctors make sure your schedule is up to date.',
  },
]
