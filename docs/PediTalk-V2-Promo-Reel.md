# PediTalk V2 Promo Reel (73s, 9:16, 60fps)

Vertical Instagram Reel modeled on the V1 reel DNA: warm ivory (`#FAF8F5`) canvas, emerald + crisp black type, spring phone/card transitions, big readable captions, masked-line reveals, ECG pulse, specular sweeps, and the synthesized UI sounds in `public/sounds/`. No watermark.

## Spec

- Composition: `PediTalkV2Promo` in `remotion/Root.tsx`
- Format: 1080×1920, 60fps, **4380 frames = 73.0s** (180-frame / 3.0s intro + 4200 frames of existing scenes)
- Export: H.264 MP4, `yuv420p`, CRF 18 (no watermark)
- Source: `remotion/v2/PediTalkV2Promo.tsx` + `remotion/v2/promo/*`

## Render

```bash
pnpm install
pnpm remotion:render-v2-promo
# output: out/PediTalkV2-Promo.mp4
```

Preview in the studio:

```bash
pnpm remotion:studio
# choose composition: PediTalkV2Promo
```

## Beat sheet

| Time | Frames | Beat | What is on screen |
| --- | --- | --- | --- |
| 0–3s | 0–180 | Intro: PediTalk V2 is here! | Snappy spring pop "PediTalk V2 is here!" on ivory, emerald pulse rings + accent line (`remotion/v2/promo/IntroV2.tsx`) |
| 3–11s | 180–660 | Hook + PediTalk opener | Deep-ink V1 hook ("Rushed visit? Forgotten questions? Try a calmer way."), ECG pulse, ivory sheet wipe into the PediTalk logo opener |
| 11–25s | 660–1500 | 30-second Checkup Pass | Family profiles (Maya · 16, Aarav · 7 · Child, Diya · 4 · Child) autofill on tap; multi-select symptoms; custom "Ear popping" chip; Allergy chip; amber urgency banner + priority question |
| 25–39s | 1500–2340 | Exam mode + QR print | Urgency-bannered wallet pass, "Exam-Room EN \| ES" toggle, split-screen English \| Español, then a 1-page QR print sheet (letterhead, urgency banner, allergy, SBAR, QR scan) |
| 39–53s | 2340–3180 | New in V2 | Expiring SBAR handoff link with live countdown + Wallet strip; Photo Visit Vault (3 pinned photos, local-only, opt-in share); Co-Parent Diff (4 changes) |
| 53–65s | 3180–3900 | Founder + clarity | "Founded by a 16-year-old future pediatrician." + Free / Local-first / No login cards |
| 65–73s | 3900–4380 | End card | Logo + wordmark, `mypeditalk.com`, Instagram handle, clarity line, educational / 911 disclaimer |

## Real UI captures (optional swap-in)

The reel renders rebuilt UI panels that match the real components (`hero`, `family-profile-bar`, `checkup-stepper` stepper, `pass-card`, `handoff-viewer`, `visit-notes-drawer`, `saved-passes`).

To use real screenshots of the running site instead:

1. Capture the screens at 1080×1920 (or crop to that ratio) and put the files in `public/captures/`.
2. Open `remotion/v2/promo/shared.tsx` and set the matching paths in `CAPTURES`:

```ts
export const CAPTURES: Record<CaptureKey, string> = {
  checkupPass: 'captures/checkup-pass.png',
  examSplit: 'captures/exam-split.png',
  qrPrintout: 'captures/qr-printout.png',
  handoff: 'captures/handoff.png',
  wallet: 'captures/wallet.png', // wide strip crop shown inside the handoff card
  photoVault: 'captures/photo-vault.png',
  coParentDiff: 'captures/co-parent-diff.png',
}
```

Leave a path empty to keep the rebuilt panel for that beat.

## Config notes

- Instagram handle: `INSTAGRAM_HANDLE` in `remotion/v2/promo/shared.tsx` (currently `@mypeditalk`; change it if the real handle differs).
- Beat boundaries live in `V2_PROMO_BEATS` (shared.tsx); act durations in `PediTalkV2Promo.tsx` read from it. The total is 4380 frames (73s): a 180-frame (3s) intro (`V2_PROMO_INTRO_FRAMES`) plus the original 4200 frames. `V2_PROMO_SPEC.durationInFrames` is `4200 + V2_PROMO_INTRO_FRAMES`, so the intro length can be changed in one place.
