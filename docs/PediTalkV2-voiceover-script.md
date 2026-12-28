# Introducing PediTalk V2 — Walkthrough Video Script & Captions

**Composition:** `IntroducingPediTalkV2` in `remotion/Root.tsx`
**Format:** 1920×1080, 30 fps, 7,200 frames = **4:00**
**Source:** `remotion/v2/IntroducingPediTalkV2.tsx`
**Voiceover / captions:** 8 chapters below, timed to the on-screen chapters.
**Style:** copied from the original intro reel (`remotion/scenes/Act1Hook.tsx` … `Act5Outro.tsx`): ivory ground, Apple-keynote masked line reveals, spring physics (`APPLE_SPRING`), ECG pulse motif, specular sweeps, soft UI sounds from `public/sounds/`.

## Render

```bash
pnpm install
pnpm remotion:render-v2
# output: out/PediTalkV2-Walkthrough.mp4 (H.264, yuv420p)
```

Preview in the Remotion studio:

```bash
pnpm remotion:studio
# choose composition: IntroducingPediTalkV2
```

> The composition and script are in the repo. Rendering the MP4 requires running the command above on a machine with Node + pnpm (it was not rendered in this session).

---

## 1. 0:00–0:25 — Introducing PediTalk V2 · Reveal & Trust Boundaries

**On-screen title:** Introducing PediTalk V2
**Hook:** “Unlimited features waiting for you — same calm look, built for real visits.”

**Voiceover:**
> Meet PediTalk V2. Unlimited features waiting for you — same calm look, built for real visits.
> Start as a guest. Your pass stays on this device. PediTalk is an educational visit-prep tool: it does not give a diagnosis, it is not a HIPAA-certified portal, and it does not connect to a live EHR. In an emergency, call 911.
> Everything you see next works in the app. No dead buttons.

**Captions:**
- Introducing PediTalk V2
- Unlimited features waiting for you — same calm look, built for real visits.
- Guest Mode first · stored on your device
- Not medical advice · emergencies = 911

---

## 2. 0:25–0:50 — Spotlight Tour, 4-Tab Nav & EN / ES

**Voiceover:**
> First, a short spotlight tour with real arrows. Skip it, or choose “Don’t show again.” You can replay it any time from the question-mark button.
> Navigation is now four clear tabs: Pass, Body & Decoder, Vitals & Care, and Wallet. On a phone, a fixed four-tab bar stays under your thumb.
> Tap “Try sample (Maya Patel)” to see a complete pass in one tap.
> Every view change is a crisp 150-millisecond crossfade — instant if you prefer reduced motion.
> And the EN | ES toggle works in the header, on the pass, in Show-to-Doctor, on shared summaries, and in the clinic handoff.

**Captions:**
- Skip or replay the 4-step spotlight tour
- Pass · Body & Decoder · Vitals & Care · Wallet
- Try sample (Maya Patel)
- 150ms crossfade · EN | ES everywhere

---

## 3. 0:50–1:20 — Plain-English Vitals & Triage Check

**Voiceover:**
> Numbers should calm you down, not scare you. Vitals compares heart rate, breathing, temperature, sleep, and hydration with typical age ranges.
> Turn on Plain English to read what each number usually means, what its limits are, and questions to ask your pediatrician.
> Before you finalize a pass, a three-step Red-Flag versus Wait check asks one clear question: call 911 now, call the nurse line today, or plan a routine visit.
> It is a parent checklist, not a medical decision.

**Captions:**
- AAP-style age ranges for heart rate, breathing, sleep, hydration
- Plain English: meaning, limits, and questions to ask
- Red-Flag vs. Wait: 911 now · nurse line today · routine visit

---

## 4. 1:20–1:55 — Checkup Pass, School / Coach Mode & Exam Split

**Voiceover:**
> Building a pass stays fast: autofill a family profile, pick several symptoms, add your own, set urgency, and write your number-one question.
> Print a crisp one-page sheet with a color-coded urgency banner, the priority question, a 30-second SBAR script, and a QR code.
> Need a caregiver card? The School, Camp, and Coach Pass condenses allergies, inhaler or EpiPen needs, and red flags onto one card.
> In the exam room, flip on Exam-Room Mode for a split screen: English on one side, Español on the other.

**Captions:**
- Autofill family profiles · multi-select + custom symptoms
- 1-page QR print sheet with 30-second SBAR
- School / Camp / Coach Pass: allergies · inhaler / EpiPen · red flags
- Exam-Room Mode: English | Español

---

## 5. 1:55–2:30 — Desktop Clinic Handoff Console

**Voiceover:**
> Here is the big new handoff. From any pass, create a clinic handoff link that expires in two to four hours.
> Front-desk staff, nurses, or doctors open it in any browser — no staff account, no login, no per-seat license.
> The desktop view shows clean SBAR blocks, allergies, red-flag checks, an EN / ES toggle, and a live countdown. The family can press “End share now” at any time.
> One click copies the SBAR for the chart. Print it in one or two clean pages, or export a JSON FHIR-style bundle.
> Photos are included only if the family marks them and turns sharing on. It is clearly labelled a patient-supplied handoff summary — not the legal medical record and not a HIPAA-certified EHR portal. No permanent searchable chart is stored.

**Captions:**
- /handoff/[code] · expires in 2–4 hours · revocable
- No staff login or per-seat license
- Copy SBAR for chart · clean print · JSON FHIR-style export
- Patient-supplied summary · not the legal record

---

## 6. 2:30–3:05 — Photo Visit Vault & Co-Parent Diff

**Voiceover:**
> The Photo Visit Vault keeps up to three timestamped photos with body-pin labels, straight in the browser.
> Photos stay local unless you mark one to share in a handoff.
> And when the same child has two visits, the Co-Parent Diff shows exactly what changed since last visit: urgency, symptoms, temperature, and the priority question.

**Captions:**
- Up to 3 timestamped photos with body-pin labels
- Local by default · opt-in for handoff
- “What changed since last visit” summary for co-parents

---

## 7. 3:05–3:35 — Discharge Decoder, .ics Reminders & Google Sync

**Voiceover:**
> After the visit, type what the pediatrician said. The Discharge-to-Decoder highlights words like otitis media or febrile and explains them in plain English.
> Log medications and dosing, then add the follow-up date to your calendar with one .ics download.
> Signing in is optional. With Supabase keys configured, one-tap Google sign-in is real. On first sign-in, local passes, family profiles, visit notes, and pinned questions merge safely without overwriting existing records. Without keys, the app says plainly that it is a device-only profile — it never fakes cloud sync.

**Captions:**
- Discharge-to-Decoder explains clinician words
- 1-tap .ics follow-up reminder
- Real Google OAuth when configured · safe local merge
- Guest Mode default · no fake cloud sync

---

## 8. 3:35–4:00 — Clinic QR Kit & Closing

**Voiceover:**
> For clinics, the Clinic Kit prints waiting-room QR tent cards with UTM tracking. No staff account or license needed.
> That is PediTalk V2. Unlimited features waiting for you — same calm look, built for real visits.
> Free in any browser. Guest Mode first. Educational visit-prep only — not medical advice or diagnosis. In an emergency, call 911.
> Start your pass at mypeditalk.com.

**Captions:**
- /clinic-kit · printable QR tent cards with UTM tracking
- PediTalk V2 — unlimited features waiting for you
- mypeditalk.com · Guest Mode first
- Educational only · emergencies = 911

---

## Sound cues (from composition)

| Time | Cue | File |
| --- | --- | --- |
| 0:00 | whoosh on title reveal | `public/sounds/whoosh.wav` |
| 0:01.7 | pop on hook line | `public/sounds/pop.wav` |
| each chapter start | soft whoosh | `public/sounds/whoosh.wav` |
| 3:45 | pop on end title | `public/sounds/pop.wav` |
