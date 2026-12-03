import { ReactNode } from 'react'
import { AlertTriangle, CheckCircle, TrendingDown } from 'lucide-react'

interface DailyLimitProgressProps {
  spent: number
  limit: number
  currency?: string
  date?: Date | string
  icon?: ReactNode
  category?: string
  warningThreshold?: number
  showDetails?: boolean
}

export default function DailyLimitProgress({
  spent,
  limit,
  currency = '₹',
  date,
  icon,
  category,
  warningThreshold = 0.8,
  showDetails = true
}: DailyLimitProgressProps) {
  const percentage = Math.min((spent / limit) * 100, 100)
  const isWarning = percentage >= warningThreshold * 100 && percentage < 100
  const isExceeded = spent > limit
  const remaining = limit - spent

  // Determine color based on status
  const getStatusColor = () => {
    if (isExceeded) return { bar: '#ef4444', text: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' }
    if (isWarning) return { bar: '#f59e0b', text: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' }
    return { bar: '#10b981', text: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' }
  }

  const statusColor = getStatusColor()
  const dateStr = date ? (typeof date === 'string' ? date : date.toLocaleDateString('en-IN')) : new Date().toLocaleDateString('en-IN')

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.04) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '14px',
        padding: '16px',
        backdropFilter: 'blur(10px)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        {/* Category and date */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {icon && (
            <div style={{ fontSize: '18px', opacity: 0.8 }}>
              {icon}
            </div>
          )}
          <div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>
              {category || 'Daily Limit'}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
              {dateStr}
            </div>
          </div>
        </div>

        {/* Status indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 10px',
            backgroundColor: statusColor.bg,
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: '600',
            color: statusColor.text,
            textTransform: 'uppercase',
            letterSpacing: '0.3px'
          }}
        >
          {isExceeded ? (
            <>
              <AlertTriangle size={14} />
              Exceeded
            </>
          ) : isWarning ? (
            <>
              <AlertTriangle size={14} />
              Warning
            </>
          ) : (
            <>
              <CheckCircle size={14} />
              On Track
            </>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: '12px' }}>
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '4px',
            overflow: 'hidden',
            border: `1px solid rgba(255, 255, 255, 0.05)`
          }}
        >
          {/* Progress fill */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              height: '100%',
              width: `${percentage}%`,
              background: `linear-gradient(90deg, ${statusColor.bar} 0%, ${statusColor.bar}cc 100%)`,
              borderRadius: '4px',
              transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: `0 0 10px ${statusColor.bar}60`,
              animation: percentage >= 95 ? 'shimmer-progress 2s infinite' : 'none'
            }}
          />

          {/* Threshold marker */}
          <div
            style={{
              position: 'absolute',
              left: `${warningThreshold * 100}%`,
              top: 0,
              width: '2px',
              height: '100%',
              backgroundColor: 'rgba(245, 158, 11, 0.5)',
              zIndex: 2
            }}
          />
        </div>

        {/* Percentage text */}
        <div
          style={{
            marginTop: '8px',
            fontSize: '11px',
            fontWeight: '600',
            color: statusColor.text,
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          {Math.round(percentage)}% of budget used
          {isExceeded && (
            <span style={{ color: '#ef4444', marginLeft: '4px' }}>
              ({currency}{(spent - limit).toLocaleString('en-IN')} over)
            </span>
          )}
        </div>
      </div>

      {/* Details grid */}
      {showDetails && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
          {/* Spent */}
          <div
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '8px',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '2px' }}>
              Spent
            </div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: statusColor.text }}>
              {currency}{spent.toLocaleString('en-IN')}
            </div>
          </div>

          {/* Limit */}
          <div
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '8px',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '2px' }}>
              Limit
            </div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>
              {currency}{limit.toLocaleString('en-IN')}
            </div>
          </div>

          {/* Remaining */}
          <div
            style={{
              backgroundColor: remaining >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              border: remaining >= 0 ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              padding: '8px',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '2px' }}>
              {remaining >= 0 ? 'Remaining' : 'Overspent'}
            </div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '700',
                color: remaining >= 0 ? '#10b981' : '#ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px'
              }}
            >
              {remaining >= 0 ? (
                <TrendingDown size={14} />
              ) : (
                <AlertTriangle size={14} />
              )}
              {currency}{Math.abs(remaining).toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      )}

      {/* Warning message */}
      {(isWarning || isExceeded) && (
        <div
          style={{
            marginTop: '12px',
            padding: '10px 12px',
            backgroundColor: `${statusColor.bar}20`,
            border: `1px solid ${statusColor.bar}40`,
            borderRadius: '8px',
            fontSize: '12px',
            color: statusColor.text,
            fontWeight: '500',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}
        >
          <AlertTriangle size={16} style={{ marginTop: '1px', flexShrink: 0 }} />
          <div>
            {isExceeded ? (
              <>
                You've exceeded your daily limit by {currency}
                {(spent - limit).toLocaleString('en-IN')}. Consider reducing expenses.
              </>
            ) : (
              <>
                You're approaching your daily limit. {currency}
                {remaining.toLocaleString('en-IN')} remaining.
              </>
            )}
          </div>
        </div>
      )}

      {/* Success message */}
      {!isWarning && !isExceeded && (
        <div
          style={{
            marginTop: '12px',
            padding: '10px 12px',
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            borderRadius: '8px',
            fontSize: '12px',
            color: '#10b981',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}
        >
          <CheckCircle size={16} style={{ marginTop: '1px', flexShrink: 0 }} />
          <div>
            Great job! You're within your daily budget. Keep it up!
          </div>
        </div>
      )}
    </div>
  )
}
