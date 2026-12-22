import React from 'react'
import { COLORS, FONTS } from '../theme'
import { SpecularSweep } from './MotionKit'

/**
 * Sleek titanium-bezel vertical iPhone mockup with 3D perspective,
 * Dynamic Island, hardware buttons, and glass specular sweep.
 */
export const IPhoneMockup: React.FC<{
  children: React.ReactNode
  width?: number
  height?: number
  rotateX?: number
  rotateY?: number
  rotateZ?: number
  scale?: number
  translateY?: number
  sweepAt?: number
  screenBg?: string
}> = ({
  children,
  width = 500,
  height = 980,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  translateY = 0,
  sweepAt,
  screenBg = COLORS.ivory,
}) => {
  const bezel = 16
  const outerRadius = 76
  const innerRadius = outerRadius - bezel + 4

  return (
    <div
      style={{
        perspective: 2200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: width + bezel * 2,
          height: height + bezel * 2,
          padding: bezel,
          borderRadius: outerRadius,
          background: 'linear-gradient(145deg, #2B3340 0%, #111827 45%, #1E2532 100%)',
          boxShadow:
            '0 50px 120px rgba(17,24,39,0.28), 0 18px 40px rgba(17,24,39,0.16), inset 0 2px 3px rgba(255,255,255,0.25), inset 0 -2px 6px rgba(0,0,0,0.6)',
          transform: `translateY(${translateY}px) scale(${scale}) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {/* Hardware side buttons */}
        <div
          style={{
            position: 'absolute',
            left: -4,
            top: 210,
            width: 4,
            height: 62,
            borderRadius: '4px 0 0 4px',
            backgroundColor: '#374151',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: -4,
            top: 294,
            width: 4,
            height: 62,
            borderRadius: '4px 0 0 4px',
            backgroundColor: '#374151',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: -4,
            top: 250,
            width: 4,
            height: 98,
            borderRadius: '0 4px 4px 0',
            backgroundColor: '#374151',
          }}
        />

        {/* Inner screen viewport */}
        <div
          style={{
            position: 'relative',
            width,
            height,
            borderRadius: innerRadius,
            overflow: 'hidden',
            backgroundColor: screenBg,
            boxShadow: 'inset 0 0 0 1px rgba(17,24,39,0.08)',
          }}
        >
          {/* Status Bar + Dynamic Island */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 54,
              zIndex: 30,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 30px',
              background: `linear-gradient(180deg, ${screenBg}F0 55%, ${screenBg}00 100%)`,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.sans,
                fontSize: 16,
                fontWeight: 700,
                color: COLORS.ink,
              }}
            >
              9:41
            </span>
            {/* Dynamic Island */}
            <div
              style={{
                width: 122,
                height: 32,
                borderRadius: 999,
                backgroundColor: '#0A0D12',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingRight: 10,
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: 'radial-gradient(circle, #1E3A5F 0%, #0A0D12 75%)',
                }}
              />
            </div>
            {/* Signal + Battery dots */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
                {[5, 8, 11, 14].map((h) => (
                  <div
                    key={h}
                    style={{
                      width: 3,
                      height: h,
                      borderRadius: 1,
                      backgroundColor: COLORS.ink,
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  width: 24,
                  height: 12,
                  borderRadius: 3.5,
                  border: `1.5px solid ${COLORS.ink}`,
                  padding: 1.5,
                }}
              >
                <div style={{ width: '82%', height: '100%', borderRadius: 1.5, backgroundColor: COLORS.ink }} />
              </div>
            </div>
          </div>

          {/* Scrollable / Panning Screen Content */}
          <div style={{ position: 'relative', width: '100%', height: '100%', paddingTop: 56 }}>
            {children}
          </div>

          {/* Home indicator bar */}
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 146,
              height: 5,
              borderRadius: 999,
              backgroundColor: 'rgba(17,24,39,0.22)',
              zIndex: 30,
            }}
          />

          {/* Subtle Apple glass reflection sweep */}
          {sweepAt !== undefined && (
            <SpecularSweep startFrame={sweepAt} duration={72} borderRadius={innerRadius} intensity={0.35} />
          )}
        </div>
      </div>
    </div>
  )
}
