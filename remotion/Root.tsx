<<<<<<< HEAD
import React from 'react'
import { Composition, Series } from 'remotion'
import { Act1Hook } from './scenes/Act1Hook'
import { Act2Welcome } from './scenes/Act2Welcome'
import { Act3ABuilder } from './scenes/Act3ABuilder'
import { Act3BPassPrint } from './scenes/Act3BPassPrint'
import { Act3CEcosystem } from './scenes/Act3CEcosystem'
import { Act4Outcome } from './scenes/Act4Outcome'
import { Act5Outro } from './scenes/Act5Outro'
import { HighlightCheckupPass } from './highlights/HighlightCheckupPass'
import { HighlightBodyGuide } from './highlights/HighlightBodyGuide'
import { HighlightVitals } from './highlights/HighlightVitals'
import { HighlightCaseQuiz } from './highlights/HighlightCaseQuiz'
import { HighlightPlaybook } from './highlights/HighlightPlaybook'
import { NewUpdateLaunchReel } from './highlights/NewUpdateLaunchReel'
import { CoverPass, CoverBody, CoverVitals, CoverQuiz, CoverPlaybook } from './highlights/Covers'
import { IntroducingPediTalkV2, V2_SPEC } from './v2/IntroducingPediTalkV2'

export const PediTalkReel: React.FC = () => {
  return (
    <Series>
      <Series.Sequence durationInFrames={300}>
        <Act1Hook />
      </Series.Sequence>
      <Series.Sequence durationInFrames={480}>
        <Act2Welcome />
      </Series.Sequence>
      <Series.Sequence durationInFrames={660}>
        <Act3ABuilder />
      </Series.Sequence>
      <Series.Sequence durationInFrames={660}>
        <Act3BPassPrint />
      </Series.Sequence>
      <Series.Sequence durationInFrames={600}>
        <Act3CEcosystem />
      </Series.Sequence>
      <Series.Sequence durationInFrames={480}>
        <Act4Outcome />
      </Series.Sequence>
      <Series.Sequence durationInFrames={420}>
        <Act5Outro />
      </Series.Sequence>
    </Series>
  )
}

const VERTICAL = { width: 1080, height: 1920, fps: 60 } as const

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Original full-length product reel */}
      <Composition
        id="PediTalkInstagramReel"
        component={PediTalkReel}
        durationInFrames={3600}
        fps={60}
        width={1080}
        height={1920}
      />

      {/* Instagram Highlight videos — 10s each */}
      <Composition id="HighlightCheckupPass" component={HighlightCheckupPass} durationInFrames={600} {...VERTICAL} />
      <Composition id="HighlightBodyGuide" component={HighlightBodyGuide} durationInFrames={600} {...VERTICAL} />
      <Composition id="HighlightVitals" component={HighlightVitals} durationInFrames={600} {...VERTICAL} />
      <Composition id="HighlightCaseQuiz" component={HighlightCaseQuiz} durationInFrames={600} {...VERTICAL} />
      <Composition id="HighlightPlaybook" component={HighlightPlaybook} durationInFrames={600} {...VERTICAL} />

      {/* Instagram launch reel — 18s */}
      <Composition id="NewUpdateLaunchReel" component={NewUpdateLaunchReel} durationInFrames={1080} {...VERTICAL} />

      {/* PediTalk V2 — 4:00 Apple-style walkthrough (1920x1080 @ 30fps) */}
      <Composition
        id="IntroducingPediTalkV2"
        component={IntroducingPediTalkV2}
        durationInFrames={V2_SPEC.durationInFrames}
        fps={V2_SPEC.fps}
        width={V2_SPEC.width}
        height={V2_SPEC.height}
      />

      {/* Highlight cover stills — 1080x1920 */}
      <Composition id="CoverPass" component={CoverPass} durationInFrames={1} {...VERTICAL} />
      <Composition id="CoverBody" component={CoverBody} durationInFrames={1} {...VERTICAL} />
      <Composition id="CoverVitals" component={CoverVitals} durationInFrames={1} {...VERTICAL} />
      <Composition id="CoverQuiz" component={CoverQuiz} durationInFrames={1} {...VERTICAL} />
      <Composition id="CoverPlaybook" component={CoverPlaybook} durationInFrames={1} {...VERTICAL} />
    </>
  )
}
=======
import React from 'react'
import { Composition, Series } from 'remotion'
import { Act1Hook } from './scenes/Act1Hook'
import { Act2Welcome } from './scenes/Act2Welcome'
import { Act3ABuilder } from './scenes/Act3ABuilder'
import { Act3BPassPrint } from './scenes/Act3BPassPrint'
import { Act3CEcosystem } from './scenes/Act3CEcosystem'
import { Act4Outcome } from './scenes/Act4Outcome'
import { Act5Outro } from './scenes/Act5Outro'
import { HighlightCheckupPass } from './highlights/HighlightCheckupPass'
import { HighlightBodyGuide } from './highlights/HighlightBodyGuide'
import { HighlightVitals } from './highlights/HighlightVitals'
import { HighlightCaseQuiz } from './highlights/HighlightCaseQuiz'
import { HighlightPlaybook } from './highlights/HighlightPlaybook'
import { NewUpdateLaunchReel } from './highlights/NewUpdateLaunchReel'
import { CoverPass, CoverBody, CoverVitals, CoverQuiz, CoverPlaybook } from './highlights/Covers'
import { IntroducingPediTalkV2, V2_SPEC } from './v2/IntroducingPediTalkV2'
import { PediTalkV2Promo, V2_PROMO_SPEC } from './v2/PediTalkV2Promo'

export const PediTalkReel: React.FC = () => {
  return (
    <Series>
      <Series.Sequence durationInFrames={300}>
        <Act1Hook />
      </Series.Sequence>
      <Series.Sequence durationInFrames={480}>
        <Act2Welcome />
      </Series.Sequence>
      <Series.Sequence durationInFrames={660}>
        <Act3ABuilder />
      </Series.Sequence>
      <Series.Sequence durationInFrames={660}>
        <Act3BPassPrint />
      </Series.Sequence>
      <Series.Sequence durationInFrames={600}>
        <Act3CEcosystem />
      </Series.Sequence>
      <Series.Sequence durationInFrames={480}>
        <Act4Outcome />
      </Series.Sequence>
      <Series.Sequence durationInFrames={420}>
        <Act5Outro />
      </Series.Sequence>
    </Series>
  )
}

const VERTICAL = { width: 1080, height: 1920, fps: 60 } as const

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Original full-length product reel */}
      <Composition
        id="PediTalkInstagramReel"
        component={PediTalkReel}
        durationInFrames={3600}
        fps={60}
        width={1080}
        height={1920}
      />

      {/* Instagram Highlight videos — 10s each */}
      <Composition id="HighlightCheckupPass" component={HighlightCheckupPass} durationInFrames={600} {...VERTICAL} />
      <Composition id="HighlightBodyGuide" component={HighlightBodyGuide} durationInFrames={600} {...VERTICAL} />
      <Composition id="HighlightVitals" component={HighlightVitals} durationInFrames={600} {...VERTICAL} />
      <Composition id="HighlightCaseQuiz" component={HighlightCaseQuiz} durationInFrames={600} {...VERTICAL} />
      <Composition id="HighlightPlaybook" component={HighlightPlaybook} durationInFrames={600} {...VERTICAL} />

      {/* Instagram launch reel — 18s */}
      <Composition id="NewUpdateLaunchReel" component={NewUpdateLaunchReel} durationInFrames={1080} {...VERTICAL} />

      {/* PediTalk V2 — 4:00 Apple-style walkthrough (1920x1080 @ 30fps) */}
      <Composition
        id="IntroducingPediTalkV2"
        component={IntroducingPediTalkV2}
        durationInFrames={V2_SPEC.durationInFrames}
        fps={V2_SPEC.fps}
        width={V2_SPEC.width}
        height={V2_SPEC.height}
      />

      {/* Highlight cover stills — 1080x1920 */}
      <Composition id="CoverPass" component={CoverPass} durationInFrames={1} {...VERTICAL} />
      <Composition id="CoverBody" component={CoverBody} durationInFrames={1} {...VERTICAL} />
      <Composition id="CoverVitals" component={CoverVitals} durationInFrames={1} {...VERTICAL} />
      <Composition id="CoverQuiz" component={CoverQuiz} durationInFrames={1} {...VERTICAL} />
      <Composition id="CoverPlaybook" component={CoverPlaybook} durationInFrames={1} {...VERTICAL} />

      {/* PediTalk V2 promo reel — 70s vertical (1080x1920 @ 60fps) */}
      <Composition
        id="PediTalkV2Promo"
        component={PediTalkV2Promo}
        durationInFrames={V2_PROMO_SPEC.durationInFrames}
        fps={V2_PROMO_SPEC.fps}
        width={V2_PROMO_SPEC.width}
        height={V2_PROMO_SPEC.height}
      />
    </>
  )
}
>>>>>>> 2ae5a06 (Hospital-grade PediTalk redesign)
