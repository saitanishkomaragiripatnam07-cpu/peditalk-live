#!/usr/bin/env node
/**
 * Renders the full Instagram launch pack:
 *   - 6 MP4 highlights into highlights-export/
 *   - 5 cover PNGs into highlights-export/covers/
 * Uses `npx remotion render` and `npx remotion still`.
 */
import { mkdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const ENTRY = 'remotion/index.ts'
const OUT_DIR = 'highlights-export'
const COVER_DIR = join(OUT_DIR, 'covers')

const VIDEOS = [
  { id: 'HighlightCheckupPass', file: 'HighlightCheckupPass.mp4' },
  { id: 'HighlightBodyGuide', file: 'HighlightBodyGuide.mp4' },
  { id: 'HighlightVitals', file: 'HighlightVitals.mp4' },
  { id: 'HighlightCaseQuiz', file: 'HighlightCaseQuiz.mp4' },
  { id: 'HighlightPlaybook', file: 'HighlightPlaybook.mp4' },
  { id: 'NewUpdateLaunchReel', file: 'NewUpdateLaunchReel.mp4' },
]

const COVERS = [
  { id: 'CoverPass', file: 'CoverPass.png' },
  { id: 'CoverBody', file: 'CoverBody.png' },
  { id: 'CoverVitals', file: 'CoverVitals.png' },
  { id: 'CoverQuiz', file: 'CoverQuiz.png' },
  { id: 'CoverPlaybook', file: 'CoverPlaybook.png' },
]

mkdirSync(join(ROOT, COVER_DIR), { recursive: true })

// shell: true lets Windows resolve npx.cmd from Git Bash / cmd
function runNpx(args) {
  console.log(`\n$ npx ${args.join(' ')}`)
  const result = spawnSync('npx', args, { cwd: ROOT, stdio: 'inherit', shell: true })
  if (result.status !== 0) {
    console.error(`\nCommand failed (exit ${result.status}): npx ${args.join(' ')}`)
    process.exit(result.status ?? 1)
  }
}

for (const video of VIDEOS) {
  runNpx(['remotion', 'render', ENTRY, video.id, join(OUT_DIR, video.file), '--codec=h264', '--crf=18'])
}

for (const cover of COVERS) {
  runNpx(['remotion', 'still', ENTRY, cover.id, join(COVER_DIR, cover.file), '--image-format=png'])
}

console.log(`\nDone. Videos in ${OUT_DIR}/ and covers in ${COVER_DIR}/`)
