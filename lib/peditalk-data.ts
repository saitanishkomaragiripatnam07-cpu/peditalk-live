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
  checks: string
  fact: string
  ask: [string, string]
}

export const guideTopics: GuideTopic[] = [
  {
    id: 'head',
    label: 'Head & Ears',
    short: 'Ears, eyes, headaches',
    icon: Ear,
    checks: 'A light in the ear, a look at the eyes, and when the headache shows up.',
    fact: 'The tiniest bone in your body lives inside your ear.',
    ask: ['Could screens or posture be part of this?', 'Do I need a hearing or vision check?'],
  },
  {
    id: 'throat',
    label: 'Throat & Sinuses',
    short: 'Tonsils, glands, congestion',
    icon: Mic,
    checks: 'A quick “ahh,” a feel of the neck glands, and sometimes a strep swab.',
    fact: 'You swallow about 1,000 times a day without noticing.',
    ask: ['Is this more likely a virus or strep?', 'When am I okay to be around people?'],
  },
  {
    id: 'lungs',
    label: 'Lungs & Breathing',
    short: 'Cough, wheeze, oxygen',
    icon: Wind,
    checks: 'Listens with a stethoscope, counts breaths, and may clip a pulse ox on a finger.',
    fact: 'The tiny air sacs in your lungs could cover half a tennis court.',
    ask: ['Could this be asthma or allergies?', 'Which breathing changes mean we should come back?'],
  },
  {
    id: 'heart',
    label: 'Heart & Vitals',
    short: 'Pulse, pressure, temperature',
    icon: HeartPulse,
    checks: 'Heart rate, breathing, temperature, and blood pressure — the snapshot that opens the visit.',
    fact: 'A teen resting heart rate often sits between 60 and 100 beats a minute.',
    ask: ['Are these numbers typical for my age?', 'Should we recheck anything today?'],
  },
  {
    id: 'stomach',
    label: 'Stomach & Digestion',
    short: 'Belly, appetite, bathroom',
    icon: Apple,
    checks: 'Where it hurts, what you ate, bathroom changes, and a gentle belly exam.',
    fact: 'Your stomach lining renews itself every few days.',
    ask: ['What should I eat or skip until this settles?', 'Which belly signs mean we should call sooner?'],
  },
  {
    id: 'sleep',
    label: 'Energy & Sleep',
    short: 'Tiredness, routines, focus',
    icon: Moon,
    checks: 'Bedtime, screens, food, and stress — sometimes plus a simple iron check.',
    fact: 'Teens naturally get sleepy later. The body clock really does shift.',
    ask: ['How much sleep do I need at my age?', 'Is it worth checking my iron?'],
  },
  {
    id: 'sports',
    label: 'Sports & Joints',
    short: 'Sprains, growth, aches',
    icon: Bone,
    checks: 'Press, bend, and compare both sides, including the growth plates.',
    fact: 'You are slightly taller in the morning. The spine compresses through the day.',
    ask: ['When can I practice again?', 'Is this a sprain or a growth-plate issue?'],
  },
  {
    id: 'stress',
    label: 'Stress & Focus',
    short: 'Mood, worry, attention',
    icon: Brain,
    checks: 'A few private questions about mood, school, and sleep. There are no wrong answers.',
    fact: 'The focus-and-planning part of the brain keeps wiring into the mid-20s.',
    ask: ['Is this everyday stress or something more?', 'Who can I talk to between visits?'],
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
  },
]

export type CaseOption = { id: string; label: string; correct: boolean }

export type CaseCard = {
  id: string
  kicker: string
  prompt: string
  options: CaseOption[]
  takeaway: string
}

export const caseCards: CaseCard[] = [
  {
    id: 'ankle',
    kicker: 'Sports',
    prompt: 'A 16-year-old twists an ankle in soccer. They can walk, and it swells. What do you ask first?',
    options: [
      { id: 'tape', label: 'Can I tape it and play tomorrow?', correct: false },
      { id: 'plate', label: 'Could this involve a growth plate?', correct: true },
      { id: 'mri', label: 'Do I need an MRI tonight?', correct: false },
    ],
    takeaway:
      'Growing bones often give at the growth plate before a ligament does. A foot that looks bent, numb, or unable to bear weight needs a same-day look.',
  },
  {
    id: 'strep',
    kicker: 'Throat',
    prompt: 'A 14-year-old has fever and a sore throat, no cough. A classmate just had strep. Best next step?',
    options: [
      { id: 'antibiotics', label: 'Start antibiotics just in case', correct: false },
      { id: 'swab', label: 'Ask for a strep swab before antibiotics', correct: true },
      { id: 'virus', label: 'No cough means it has to be a virus', correct: false },
    ],
    takeaway:
      'Most sore throats are viruses, and antibiotics do not treat those. A swab sorts strep from everything else in minutes.',
  },
  {
    id: 'iron',
    kicker: 'Energy',
    prompt: 'A 15-year-old sleeps 9 hours and is still exhausted. Periods are heavy. What is the sharp question?',
    options: [
      { id: 'more-sleep', label: 'Just sleep more and push through', correct: false },
      { id: 'ferritin', label: 'Is it worth checking iron stores?', correct: true },
      { id: 'energy-drink', label: 'Add an energy drink before school', correct: false },
    ],
    takeaway:
      'Tired plus heavy periods is a classic reason to ask about iron. Sleep still matters, and so does the lab your doctor chooses.',
  },
  {
    id: 'run',
    kicker: 'Breathing',
    prompt: 'A 17-year-old gets chest tightness only in the first minutes of a run, then feels fine at rest.',
    options: [
      { id: 'push', label: 'Push through it to build stamina', correct: false },
      { id: 'asthma', label: 'Ask if this pattern fits exercise-related asthma', correct: true },
      { id: 'ignore', label: 'Ignore it unless they pass out', correct: false },
    ],
    takeaway:
      'Tightness that appears with exercise and eases with rest belongs in an asthma conversation. Chest pain with fainting is an emergency, not a practice question.',
  },
  {
    id: 'headache',
    kicker: 'Head',
    prompt: 'A 13-year-old gets afternoon headaches after long homework blocks. No injury. Not the worst headache ever.',
    options: [
      { id: 'scan', label: 'Assume a brain scan is the next step', correct: false },
      { id: 'habits', label: 'Ask about screens, water, and posture first', correct: true },
      { id: 'daily', label: 'Take leftover pain medicine every day', correct: false },
    ],
    takeaway:
      'Everyday headaches often track sleep, water, and screens. A sudden worst-ever headache, or one after a hit to the head, is a different and urgent conversation.',
  },
]

export const playbook = [
  {
    id: 'night',
    title: 'The night before',
    body: 'Write the one thing you want answered and open your Checkup Pass. Put a medicine list or school note with your keys if it matters.',
  },
  {
    id: 'vitals',
    title: 'The first five minutes',
    body: 'Vitals come first: heart rate, breathing, temperature, blood pressure. Ask which numbers are typical for this age.',
  },
  {
    id: 'thirty',
    title: 'Say it in 30 seconds',
    body: 'Name the problem, how long it has been there, and what makes it better or worse. Hand over the pass if the words feel hard.',
  },
  {
    id: 'exam',
    title: 'During the exam',
    body: 'Point to the spot. Mention sleep, food, sports, or stress if they touch the problem. Private questions with a teen are a normal part of the visit.',
  },
  {
    id: 'goodbye',
    title: 'Before the goodbye',
    body: 'Repeat your question if the visit starts to wrap. Leave with one sentence: what to do, what to watch, and when to call.',
  },
  {
    id: 'now',
    title: 'Skip the playbook when',
    body: 'Trouble breathing, a limb that will not bear weight, a worst-ever headache, or thoughts of self-harm do not wait for a checklist. Call the doctor now, or 911.',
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
