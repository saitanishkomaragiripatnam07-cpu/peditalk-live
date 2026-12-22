export const REEL = {
  width: 1080,
  height: 1920,
  fps: 60,
  durationInFrames: 3600, // 60.0s exact
} as const

/** Exact PediTalk brand palette extracted from app/globals.css */
export const COLORS = {
  ivory: '#FAF8F5',
  ivoryDeep: '#F2EDE4',
  secondary: '#EFEBE4',
  border: '#E7E1D8',
  ink: '#111827',
  inkSoft: '#1F2937',
  muted: '#5B6170',
  white: '#FFFFFF',
  emerald: '#059669',
  emeraldLight: '#34D399',
  emeraldSoft: '#ECFDF5',
  emeraldDeep: '#047857',
  coral: '#F97316',
  coralSoft: '#FFF7ED',
  amber: '#D97706',
  amberBright: '#F59E0B',
  amberSoft: '#FFFBEB',
  red: '#DC2626',
  redSoft: '#FEF2F2',
} as const

/** Figtree + Geist Mono loaded in Root with crisp system fallbacks */
export const FONTS = {
  sans: '"Figtree", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif',
  mono: '"Geist Mono", "SF Mono", ui-monospace, Menlo, monospace',
} as const

/** Exact Apple-keynote spring physics requested */
export const APPLE_SPRING = {
  mass: 1,
  stiffness: 180,
  damping: 22,
} as const

/** Slightly snappier spring for taps & chips */
export const TAP_SPRING = {
  mass: 0.75,
  stiffness: 260,
  damping: 20,
} as const

/** Instagram Reels Safe Zone (keeps text/UI clear of top bar, captions & right rail) */
export const SAFE = {
  top: 230,
  bottom: 430,
  left: 64,
  right: 90,
} as const

/** Exact Act frame boundaries @ 60fps */
export const ACTS = {
  act1: { from: 0, duration: 300 }, // 0–5s
  act2: { from: 300, duration: 480 }, // 5–13s
  act3a: { from: 780, duration: 660 }, // 13–24s
  act3b: { from: 1440, duration: 660 }, // 24–35s
  act3c: { from: 2100, duration: 600 }, // 35–45s
  act4: { from: 2700, duration: 480 }, // 45–53s
  act5: { from: 3180, duration: 420 }, // 53–60s
} as const
