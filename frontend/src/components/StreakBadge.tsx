import { useState, useEffect } from 'react'

interface StreakBadgeProps {
  currentStreak: number
  bestStreak: number
  unit: 'days' | 'weeks' | 'months'
  onClick?: () => void
  animated?: boolean
}

export default function StreakBadge({
  currentStreak,
  bestStreak,
  unit,
  onClick,
  animated = true
}: StreakBadgeProps) {
  const [fireParticles, setFireParticles] = useState<Array<{ id: number; x: number; y: number }>>([])
  const [particleId, setParticleId] = useState(0)

  // Generate fire particles when streak updates
  useEffect(() => {
    if (!animated || currentStreak === 0) return

    const interval = setInterval(() => {
      const newParticles = Array.from({ length: 2 }, () => ({
        id: particleId + Math.random(),
        x: Math.random() * 60 - 30,
        y: Math.random() * 20 - 40
      }))

      setFireParticles((prev) => [...prev, ...newParticles])
      setParticleId((prev) => prev + 1)

      // Clean up old particles
      setTimeout(() => {
        setFireParticles((prev) => prev.slice(-6))
      }, 300)
    }, 500)

    return () => clearInterval(interval)
  }, [currentStreak, animated, particleId])

  const isOnStreak = currentStreak > 0
  const isBestStreak = currentStreak === bestStreak && currentStreak > 0

  return (
    <div
      onClick={onClick}
      style={{
        position: 'relative',
        display: 'inline-block',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.3s ease'
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'scale(1.08)'
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'scale(1)'
        }
      }}
    >
      {/* Main badge container */}
      <div
        style={{
          background: isOnStreak
            ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(245, 158, 11, 0.2) 100%)'
            : 'linear-gradient(135deg, rgba(107, 114, 128, 0.2) 0%, rgba(107, 114, 128, 0.1) 100%)',
          border: `2px solid ${isOnStreak ? 'rgba(245, 158, 11, 0.5)' : 'rgba(107, 114, 128, 0.3)'}`,
          borderRadius: '16px',
          padding: '12px 16px',
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: isOnStreak
            ? '0 0 20px rgba(245, 158, 11, 0.3), inset 0 0 10px rgba(245, 158, 11, 0.1)'
            : 'none'
        }}
      >
        {/* Background glow animation */}
        {isOnStreak && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle at center, rgba(245, 158, 11, 0.2) 0%, transparent 70%)',
              animation: 'glow-pulse 2s ease-in-out infinite',
              pointerEvents: 'none'
            }}
          />
        )}

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Fire emoji with animation */}
          <div
            style={{
              fontSize: '24px',
              animation: isOnStreak && animated ? 'float 2s ease-in-out infinite' : 'none',
              transformOrigin: 'center bottom',
              position: 'relative'
            }}
          >
            🔥
            {/* Fire particles */}
            {fireParticles.map((particle) => (
              <div
                key={particle.id}
                style={{
                  position: 'absolute',
                  left: `calc(50% + ${particle.x}px)`,
                  top: `calc(0% + ${particle.y}px)`,
                  fontSize: '14px',
                  opacity: 0,
                  animation: 'fadeOut 0.6s ease-out forwards',
                  pointerEvents: 'none',
                  textShadow: '0 0 8px rgba(245, 158, 11, 0.8)'
                }}
              >
                ✨
              </div>
            ))}
          </div>

          {/* Text content */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Streak count */}
            <div
              style={{
                fontSize: '18px',
                fontWeight: '700',
                color: isOnStreak ? '#fbbf24' : 'var(--text-secondary)',
                letterSpacing: '-0.5px',
                lineHeight: 1
              }}
            >
              {currentStreak}
            </div>

            {/* Unit label */}
            <div
              style={{
                fontSize: '10px',
                color: isOnStreak ? '#f59e0b' : 'var(--text-secondary)',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.3px',
                lineHeight: 1
              }}
            >
              {unit}
            </div>
          </div>

          {/* Divider */}
          <div
            style={{
              width: '1px',
              height: '32px',
              background: isOnStreak ? 'rgba(245, 158, 11, 0.3)' : 'rgba(107, 114, 128, 0.2)',
              margin: '0 8px'
            }}
          />

          {/* Best streak */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: '600',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.3px'
              }}
            >
              Best
            </div>
            <div
              style={{
                fontSize: '16px',
                fontWeight: '700',
                color: isBestStreak ? '#fbbf24' : 'var(--text-primary)',
                letterSpacing: '-0.5px'
              }}
            >
              {bestStreak}
            </div>
          </div>
        </div>

        {/* Best streak badge */}
        {isBestStreak && (
          <div
            style={{
              position: 'absolute',
              top: '-8px',
              right: '-8px',
              background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              fontWeight: '700',
              color: '#1f2937',
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.4)',
              animation: 'bounce-in 0.5s ease-out'
            }}
          >
            ⭐
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeOut {
          from {
            opacity: 1;
            transform: translateY(-20px) scale(1);
          }
          to {
            opacity: 0;
            transform: translateY(-40px) scale(0.5);
          }
        }
      `}</style>
    </div>
  )
}
