import { ReactNode } from 'react'
import { ArrowUp, ArrowDown } from 'lucide-react'

interface ComparisonCardProps {
  label: string
  value1: number
  label1: string
  value2: number
  label2: string
  changePercent: number
  changeLabel?: string
  currency?: string
  variant?: 'success' | 'warning' | 'danger' | 'info'
  icon?: ReactNode
}

export default function ComparisonCard({
  label,
  value1,
  label1,
  value2,
  label2,
  changePercent,
  changeLabel = 'vs last month',
  currency = '₹',
  variant = 'success',
  icon
}: ComparisonCardProps) {
  const isPositive = changePercent >= 0
  const colorMap = {
    success: { bg: '#10b98126', text: '#10b981', accent: '#059669' },
    warning: { bg: '#f59e0b26', text: '#f59e0b', accent: '#d97706' },
    danger: { bg: '#ef444426', text: '#ef4444', accent: '#dc2626' },
    info: { bg: '#06b6d426', text: '#06b6d4', accent: '#0891b2' }
  }

  const colors = colorMap[variant]

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.04) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '16px',
        padding: '20px',
        backdropFilter: 'blur(10px)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
        e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.08) 100%)'
        e.currentTarget.style.transform = 'translateY(-4px)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
        e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.04) 100%)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      {/* Background gradient accent */}
      <div
        style={{
          position: 'absolute',
          top: '-50%',
          right: '-50%',
          width: '300px',
          height: '300px',
          background: `radial-gradient(circle, ${colors.text}15 0%, transparent 70%)`,
          pointerEvents: 'none'
        }}
      />

      {/* Header with icon and label */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {icon && (
            <div style={{ fontSize: '20px' }}>
              {icon}
            </div>
          )}
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600' }}>
            {label}
          </span>
        </div>

        {/* Change badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 10px',
            backgroundColor: colors.bg,
            color: colors.text,
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: '600'
          }}
        >
          {isPositive ? (
            <ArrowUp size={14} />
          ) : (
            <ArrowDown size={14} />
          )}
          {Math.abs(changePercent)}%
        </div>
      </div>

      {/* Values comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px', position: 'relative', zIndex: 1 }}>
        {/* Value 1 */}
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>
            {label1}
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            {currency}{value1.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Value 2 */}
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>
            {label2}
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            {currency}{value2.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Change label */}
      <div
        style={{
          fontSize: '11px',
          color: colors.text,
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '0.3px',
          position: 'relative',
          zIndex: 1
        }}
      >
        {changeLabel}
      </div>
    </div>
  )
}
