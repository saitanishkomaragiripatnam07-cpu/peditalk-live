'use client'

import { createBrowserStore } from './browser-store'

export type Wellness = {
  streak: number
  lastLog: string | null
  day: string | null
  water: number
  sleep: number
}

export type QuizScore = {
  xp: number
  liveStreak: number
  bestStreak: number
  answered: number
}

const emptyWellness: Wellness = { streak: 0, lastLog: null, day: null, water: 0, sleep: 0 }
const emptyQuiz: QuizScore = { xp: 0, liveStreak: 0, bestStreak: 0, answered: 0 }

function parseWellness(value: unknown): Wellness {
  if (!value || typeof value !== 'object') return emptyWellness
  const v = value as Record<string, unknown>
  return {
    streak: typeof v.streak === 'number' ? v.streak : 0,
    lastLog: typeof v.lastLog === 'string' ? v.lastLog : null,
    day: typeof v.day === 'string' ? v.day : null,
    water: typeof v.water === 'number' ? v.water : 0,
    sleep: typeof v.sleep === 'number' ? v.sleep : 0,
  }
}

function parseQuiz(value: unknown): QuizScore {
  if (!value || typeof value !== 'object') return emptyQuiz
  const v = value as Record<string, unknown>
  return {
    xp: typeof v.xp === 'number' ? v.xp : 0,
    liveStreak: typeof v.liveStreak === 'number' ? v.liveStreak : 0,
    bestStreak: typeof v.bestStreak === 'number' ? v.bestStreak : 0,
    answered: typeof v.answered === 'number' ? v.answered : 0,
  }
}

const wellnessStore = createBrowserStore<Wellness>({
  anonKey: 'peditalk:wellness',
  suffix: 'wellness',
  fallback: emptyWellness,
  parse: parseWellness,
})

const quizStore = createBrowserStore<QuizScore>({
  anonKey: 'peditalk:quiz',
  suffix: 'quiz',
  fallback: emptyQuiz,
  parse: parseQuiz,
})

function dayKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function todayKey() {
  return dayKey(new Date())
}

function yesterdayKey() {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return dayKey(date)
}

function commit(partial: { water?: number; sleep?: number }) {
  const current = wellnessStore.read()
  const today = todayKey()
  const already = current.day === today
  const streak = already ? current.streak : current.lastLog === yesterdayKey() ? current.streak + 1 : 1
  wellnessStore.write({
    streak: Math.max(1, streak),
    lastLog: today,
    day: today,
    water: clamp(partial.water ?? (already ? current.water : 0), 0, 12),
    sleep: clamp(partial.sleep ?? (already ? current.sleep : 0), 0, 16),
  })
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function useWellness() {
  const raw = wellnessStore.useStore()
  const today = raw.day === todayKey()
  return {
    streak: raw.streak,
    loggedToday: today,
    water: today ? raw.water : 0,
    sleep: today ? raw.sleep : 0,
    setWater: (water: number) => commit({ water }),
    setSleep: (sleep: number) => commit({ sleep }),
  }
}

export function useQuiz() {
  const score = quizStore.useStore()
  return {
    ...score,
    record(correct: boolean) {
      const current = quizStore.read()
      const liveStreak = correct ? current.liveStreak + 1 : 0
      quizStore.write({
        xp: current.xp + (correct ? 25 : 5),
        liveStreak,
        bestStreak: Math.max(current.bestStreak, liveStreak),
        answered: current.answered + 1,
      })
    },
  }
}
