import { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'

interface InsightCardProps {
  type: 'warning' | 'success' | 'info' | 'danger'
  icon: ReactNode
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  badge?: string
  dismissible?: boolean
  onDismiss?: () => void
}

export default function InsightCard({
  type,
  icon,
  title,
  description,
  actionLabel,
  onAction,
  badge,
  dismissible = false,
  onDismiss
}: InsightCardProps) {
  const colorMap = {
    success: {
      bg: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)',
      border: 'rgba(16, 185, 129, 0.3)',
      icon: '#10b981',
      accent: '#059669',
      badgeBg: 'rgba(16, 185, 129, 0.15)'
    },
    warning: {
      bg: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(245, 158, 11, 0.05) 100%)',
      border: 'rgba(245, 158, 11, 0.3)',
      icon: '#f59e0b',
      accent: '#d97706',
      badgeBg: 'rgba(245, 158, 11, 0.15)'
    },
    danger: {
      bg: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
      border: 'rgba(239, 68, 68, 0.3)',
      icon: '#ef4444',
      accent: '#dc2626',
      badgeBg: 'rgba(239, 68, 68, 0.15)'
    },
    info: {
      bg: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(6, 182, 212, 0.05) 100%)',
      border: 'rgba(6, 182, 212, 0.3)',
      icon: '#06b6d4',
      accent: '#0891b2',
      badgeBg: 'rgba(6, 182, 212, 0.15)'
    }
  }

  const colors = colorMap[type]

  return (
    <div
      style={{
        background: colors.bg,
        border: `2px solid ${colors.border}`,
        borderRadius: '14px',
        padding: '16px',
        backdropFilter: 'blur(10px)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: actionLabel ? 'pointer' : 'default',
        position: 'relative',
        overflow: 'hidden',
        animation: 'fadeIn 0.4s ease-out'
      }}
      onMouseEnter={(e) => {
        if (actionLabel) {
          e.currentTarget.style.borderColor = colors.accent
          e.currentTarget.style.transform = 'translateX(4px)'
        }
      }}
      onMouseLeave={(e) => {
        if (actionLabel) {
          e.currentTarget.style.borderColor = colors.border
          e.currentTarget.style.transform = 'translateX(0)'
        }
      }}
    >
      {/* Top accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '3px',
          background: `linear-gradient(90deg, ${colors.icon} 0%, ${colors.accent} 100%)`,
          opacity: 0.6
        }}
      />

      {/* Content container */}
      <div style={{ display: 'flex', gap: '12px', paddingTop: '4px' }}>
        {/* Icon */}
        <div
          style={{
            flex: 'shrink 0',
            fontSize: '24px',
            color: colors.icon,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            backgroundColor: colors.badgeBg,
            animation: 'float 3s ease-in-out infinite'
          }}
        >
          {icon}
        </div>

        {/* Text content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>
                {title}
              </h3>
              {badge && (
                <span
                  style={{
                    fontSize: '10px',
                    padding: '2px 8px',
                    backgroundColor: colors.badgeBg,
                    color: colors.icon,
                    borderRadius: '6px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.3px'
                  }}
                >
                  {badge}
                </span>
              )}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
              {description}
            </p>
          </div>

          {/* Action button */}
          {actionLabel && (
            <div
              onClick={onAction}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                marginTop: '10px',
                padding: '6px 10px',
                backgroundColor: colors.badgeBg,
                borderRadius: '8px',
                color: colors.icon,
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                width: 'fit-content',
                textTransform: 'uppercase',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = colors.border
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = colors.badgeBg
              }}
            >
              {actionLabel}
              <ChevronRight size={14} />
            </div>
          )}
        </div>

        {/* Dismiss button */}
        {dismissible && (
          <button
            onClick={onDismiss}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '18px',
              padding: '0',
              display: 'flex',
              alignItems: 'center',
              transition: 'color 0.2s',
              lineHeight: 1
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = colors.icon
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-secondary)'
            }}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}
