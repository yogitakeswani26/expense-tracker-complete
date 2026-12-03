import { ReactNode } from 'react'
import { ArrowUp, ArrowDown } from 'lucide-react'

interface MoneyCardProps {
  amount: number
  label: string
  trendPercent?: number
  currency?: string
  icon?: ReactNode
  variant?: 'income' | 'expense' | 'savings' | 'neutral'
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
}

export default function MoneyCard({
  amount,
  label,
  trendPercent = 0,
  currency = '₹',
  icon,
  variant = 'neutral',
  size = 'md',
  onClick
}: MoneyCardProps) {
  const gradientMap = {
    income: 'linear-gradient(135deg, #10b98126 0%, #06b6d426 100%)',
    expense: 'linear-gradient(135deg, #ef444426 0%, #f59e0b26 100%)',
    savings: 'linear-gradient(135deg, #7c3aed26 0%, #06b6d426 100%)',
    neutral: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.04) 100%)'
  }

  const colorMap = {
    income: { primary: '#10b981', accent: '#059669', light: '#d1fae5' },
    expense: { primary: '#ef4444', accent: '#dc2626', light: '#fee2e2' },
    savings: { primary: '#7c3aed', accent: '#6d28d9', light: '#ede9fe' },
    neutral: { primary: '#06b6d4', accent: '#0891b2', light: '#cffafe' }
  }

  const sizeMap = {
    sm: { padding: '12px', fontSize: '16px', labelSize: '11px' },
    md: { padding: '16px', fontSize: '24px', labelSize: '12px' },
    lg: { padding: '20px', fontSize: '32px', labelSize: '13px' }
  }

  const colors = colorMap[variant]
  const dimensions = sizeMap[size]
  const isPositive = trendPercent >= 0

  return (
    <div
      onClick={onClick}
      style={{
        background: gradientMap[variant],
        border: `1px solid rgba(255, 255, 255, 0.1)`,
        borderRadius: '16px',
        padding: dimensions.padding,
        backdropFilter: 'blur(10px)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: onClick ? 'pointer' : 'default',
        position: 'relative',
        overflow: 'hidden',
        minHeight: size === 'lg' ? '160px' : size === 'md' ? '120px' : '90px'
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(-4px)'
          e.currentTarget.style.borderColor = `${colors.primary}80`
          e.currentTarget.style.boxShadow = `0 8px 24px ${colors.primary}30`
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
          e.currentTarget.style.boxShadow = 'none'
        }
      }}
    >
      {/* Animated background gradient */}
      <div
        style={{
          position: 'absolute',
          top: '-50%',
          right: '-50%',
          width: '300px',
          height: '300px',
          background: `radial-gradient(circle, ${colors.primary}20 0%, transparent 70%)`,
          pointerEvents: 'none',
          animation: 'float 6s ease-in-out infinite'
        }}
      />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
        {/* Header: Icon and Label */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: size === 'sm' ? '6px' : '8px' }}>
          <span
            style={{
              fontSize: dimensions.labelSize,
              color: 'var(--text-secondary)',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            {label}
          </span>
          {icon && (
            <div
              style={{
                fontSize: size === 'sm' ? '14px' : size === 'md' ? '18px' : '24px',
                opacity: 0.8
              }}
            >
              {icon}
            </div>
          )}
        </div>

        {/* Amount */}
        <div
          style={{
            fontSize: dimensions.fontSize,
            fontWeight: '700',
            color: 'var(--text-primary)',
            letterSpacing: '-0.5px',
            marginBottom: trendPercent !== 0 ? '8px' : '0'
          }}
        >
          {currency}{amount.toLocaleString('en-IN')}
        </div>

        {/* Trend indicator */}
        {trendPercent !== 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: '600',
              color: colors.primary,
              backgroundColor: `${colors.primary}20`,
              width: 'fit-content',
              padding: '4px 8px',
              borderRadius: '6px'
            }}
          >
            {isPositive ? (
              <ArrowUp size={14} />
            ) : (
              <ArrowDown size={14} />
            )}
            {Math.abs(trendPercent)}% {isPositive ? 'up' : 'down'}
          </div>
        )}
      </div>

      {/* Shimmer effect on hover */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.1) 50%, transparent 100%)',
          animation: 'shimmer-progress 3s infinite',
          pointerEvents: 'none',
          opacity: 0
        }}
      />
    </div>
  )
}
