import { ReactNode } from 'react'

interface CalendarDayProps {
  date: Date | string
  amount: number
  maxAmount: number
  currency?: string
  onClick?: () => void
  icon?: ReactNode
  label?: string
}

export default function CalendarDay({
  date,
  amount,
  maxAmount,
  currency = '₹',
  onClick,
  icon,
  label
}: CalendarDayProps) {
  // Calculate intensity (0-1) for heatmap
  const intensity = maxAmount > 0 ? Math.min(amount / maxAmount, 1) : 0

  // Color gradient based on intensity
  const getHeatmapColor = (intensity: number) => {
    if (intensity < 0.33) {
      // Green to yellow transition (0-33%)
      const t = intensity / 0.33
      const r = Math.round(16 + (245 - 16) * t)
      const g = Math.round(185 + (158 - 185) * t)
      const b = 129
      return `rgb(${r}, ${g}, ${b})`
    } else if (intensity < 0.66) {
      // Yellow to orange transition (33-66%)
      const t = (intensity - 0.33) / 0.33
      const r = Math.round(245 + (239 - 245) * t)
      const g = Math.round(158 + (68 - 158) * t)
      const b = Math.round(11 + (68 - 11) * t)
      return `rgb(${r}, ${g}, ${b})`
    } else {
      // Orange to red transition (66-100%)
      const t = (intensity - 0.66) / 0.34
      const r = Math.round(239 + (239 - 239) * t)
      const g = Math.round(68 + (0 - 68) * t)
      const b = Math.round(68 + (0 - 68) * t)
      return `rgb(${r}, ${g}, ${b})`
    }
  }

  const heatmapColor = getHeatmapColor(intensity)
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const dayNum = dateObj.getDate()

  return (
    <div
      onClick={onClick}
      style={{
        position: 'relative',
        borderRadius: '12px',
        padding: '8px',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        aspectRatio: '1 / 1',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backdropFilter: 'blur(10px)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
        e.currentTarget.style.transform = 'scale(1.08)'
        e.currentTarget.style.boxShadow = `0 0 20px ${heatmapColor}80`
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
        e.currentTarget.style.transform = 'scale(1)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* Background gradient heatmap */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at center, ${heatmapColor}30 0%, ${heatmapColor}10 70%, transparent 100%)`,
          zIndex: 0,
          transition: 'all 0.3s ease'
        }}
      />

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {/* Day number */}
        <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '2px' }}>
          {dayNum}
        </div>

        {/* Icon if provided */}
        {icon && (
          <div style={{ fontSize: '12px', marginBottom: '2px', opacity: 0.8 }}>
            {icon}
          </div>
        )}

        {/* Amount */}
        <div
          style={{
            fontSize: '11px',
            fontWeight: '600',
            color: heatmapColor,
            textShadow: '0 0 8px rgba(0, 0, 0, 0.5)',
            letterSpacing: '-0.3px'
          }}
        >
          {currency}{(amount / 1000).toFixed(1)}k
        </div>
      </div>

      {/* Tooltip on hover */}
      <div
        style={{
          position: 'absolute',
          bottom: 'calc(100% + 8px)',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(15, 23, 42, 0.95)',
          border: `1px solid ${heatmapColor}`,
          borderRadius: '8px',
          padding: '8px 12px',
          whiteSpace: 'nowrap',
          fontSize: '11px',
          fontWeight: '600',
          color: 'var(--text-primary)',
          pointerEvents: 'none',
          zIndex: 10,
          opacity: 0,
          transition: 'opacity 0.2s',
          backdropFilter: 'blur(10px)',
          boxShadow: `0 0 15px ${heatmapColor}40`
        }}
        className="calendar-day-tooltip"
      >
        {label || `${currency}${amount.toLocaleString('en-IN')}`}
      </div>

      <style>{`
        [data-tooltip-visible] .calendar-day-tooltip {
          opacity: 1;
        }
      `}</style>
    </div>
  )
}
