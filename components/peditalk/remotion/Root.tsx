import React from 'react';
import { Composition, Series } from 'remotion';
import { Act1Hook } from './scenes/Act1Hook';
import { Act2Welcome } from './scenes/Act2Welcome';
import { Act3ABuilder } from './scenes/Act3ABuilder';
import { Act3BPassPrint } from './scenes/Act3BPassPrint';
import { Act3CEcosystem } from './scenes/Act3CEcosystem';
import { Act4Outcome } from './scenes/Act4Outcome';
import { Act5Outro } from './scenes/Act5Outro';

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
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="PediTalkInstagramReel"
      component={PediTalkReel}
      durationInFrames={3600}
      fps={60}
      width={1080}
      height={1920}
    />
  );
};
