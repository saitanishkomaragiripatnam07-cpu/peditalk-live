import React from 'react'
import { AbsoluteFill, Series } from 'remotion'
import { COLORS } from '../theme'
import { Act1Hook } from './promo/Act1Hook'
import { Act2Pass } from './promo/Act2Pass'
import { Act3Exam } from './promo/Act3Exam'
import { Act4V2 } from './promo/Act4V2'
import { Act5Founder } from './promo/Act5Founder'
import { Act6EndCard } from './promo/Act6EndCard'
import { V2_PROMO_BEATS, V2_PROMO_INTRO_FRAMES } from './promo/shared'
import { IntroV2 } from './promo/IntroV2'

export { V2_PROMO_SPEC, V2_PROMO_BEATS, V2_PROMO_INTRO_FRAMES, CAPTURES, INSTAGRAM_HANDLE } from './promo/shared'

// Skip the intro beat when mapping act durations; existing acts are unchanged.
const ACT_FRAMES = V2_PROMO_BEATS.filter((beat) => beat.id !== 'intro').map((beat) => beat.to - beat.from)

/**
 * PediTalk V2 Promo Reel — 73s, 9:16, 60fps, watermark-free.
 * Beat sheet (seconds): 0-3 intro, 3-11 hook + opener, 11-25 Checkup Pass,
 * 25-39 EN/ES exam + QR print, 39-53 V2 highlights, 53-65 founder + clarity,
 * 65-73 end card.
 */
export const PediTalkV2Promo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ivory }}>
      <Series>
        <Series.Sequence durationInFrames={V2_PROMO_INTRO_FRAMES}>
          <IntroV2 />
        </Series.Sequence>
        <Series.Sequence durationInFrames={ACT_FRAMES[0]}>
          <Act1Hook />
        </Series.Sequence>
        <Series.Sequence durationInFrames={ACT_FRAMES[1]}>
          <Act2Pass />
        </Series.Sequence>
        <Series.Sequence durationInFrames={ACT_FRAMES[2]}>
          <Act3Exam />
        </Series.Sequence>
        <Series.Sequence durationInFrames={ACT_FRAMES[3]}>
          <Act4V2 />
        </Series.Sequence>
        <Series.Sequence durationInFrames={ACT_FRAMES[4]}>
          <Act5Founder />
        </Series.Sequence>
        <Series.Sequence durationInFrames={ACT_FRAMES[5]}>
          <Act6EndCard />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  )
}
