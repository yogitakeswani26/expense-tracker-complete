import { useState, ReactNode } from 'react'
import { ChevronRight, X } from 'lucide-react'

interface UdhaarRowProps {
  personName: string
  personAvatar?: string
  amount: number
  type: 'owe' | 'owed'
  currency?: string
  description?: string
  onSettle?: () => void
  onSettle2?: (amount: number, notes: string) => void
  settleButtonLabel?: string
  variant?: 'primary' | 'secondary'
}

export default function UdhaarRow({
  personName,
  personAvatar,
  amount,
  type,
  currency = '₹',
  description,
  onSettle,
  onSettle2,
  settleButtonLabel = 'Settle',
  variant = 'primary'
}: UdhaarRowProps) {
  const [showModal, setShowModal] = useState(false)
  const [settleAmount, setSettleAmount] = useState(amount.toString())
  const [settleNotes, setSettleNotes] = useState('')

  const isOwe = type === 'owe'
  const bgColor = isOwe
    ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)'
    : 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)'
  const borderColor = isOwe ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'
  const accentColor = isOwe ? '#ef4444' : '#10b981'
  const textColor = isOwe ? 'var(--text-primary)' : 'var(--text-primary)'

  const handleSettleClick = () => {
    if (onSettle2) {
      setShowModal(true)
    } else if (onSettle) {
      onSettle()
    }
  }

  const handleConfirmSettle = () => {
    if (onSettle2) {
      onSettle2(parseFloat(settleAmount) || amount, settleNotes)
      setShowModal(false)
      setSettleAmount(amount.toString())
      setSettleNotes('')
    }
  }

  return (
    <>
      <div
        style={{
          background: bgColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '12px',
          padding: '14px',
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          cursor: 'pointer'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = `${accentColor}60`
          e.currentTarget.style.transform = 'translateX(4px)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = borderColor
          e.currentTarget.style.transform = 'translateX(0)'
        }}
      >
        {/* Avatar + Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
          {/* Avatar */}
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: personAvatar
                ? `url(${personAvatar}) center / cover`
                : `linear-gradient(135deg, ${accentColor}40 0%, ${accentColor}20 100%)`,
              border: `2px solid ${accentColor}60`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              fontWeight: '700',
              color: 'var(--text-primary)',
              flexShrink: 0
            }}
          >
            {!personAvatar && personName.charAt(0).toUpperCase()}
          </div>

          {/* Name and description */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '600',
                color: textColor,
                marginBottom: '2px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {personName}
            </div>
            {description && (
              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--text-secondary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {description}
              </div>
            )}
          </div>
        </div>

        {/* Amount and type badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                fontSize: '16px',
                fontWeight: '700',
                color: accentColor,
                letterSpacing: '-0.5px',
                marginBottom: '2px'
              }}
            >
              {currency}{amount.toLocaleString('en-IN')}
            </div>
            <div
              style={{
                fontSize: '10px',
                fontWeight: '600',
                color: accentColor,
                backgroundColor: `${accentColor}20`,
                padding: '2px 8px',
                borderRadius: '4px',
                textTransform: 'uppercase',
                letterSpacing: '0.3px',
                width: 'fit-content'
              }}
            >
              {isOwe ? 'You Owe' : 'They Owe'}
            </div>
          </div>

          {/* Settle button */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleSettleClick()
            }}
            style={{
              padding: '8px 12px',
              backgroundColor: `${accentColor}30`,
              border: `1px solid ${accentColor}60`,
              borderRadius: '8px',
              color: accentColor,
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.3px',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = `${accentColor}50`
              e.currentTarget.style.borderColor = accentColor
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = `${accentColor}30`
              e.currentTarget.style.borderColor = `${accentColor}60`
            }}
          >
            {settleButtonLabel}
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Settle Modal */}
      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            animation: 'fadeIn 0.3s ease-out'
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.95) 0%, rgba(10, 14, 39, 0.95) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '16px',
              padding: '24px',
              backdropFilter: 'blur(20px)',
              maxWidth: '400px',
              width: '90%',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              animation: 'scaleIn 0.3s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>
                Settle with {personName}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: '20px',
                  padding: '0',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Amount input */}
            <div style={{ marginBottom: '16px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.3px',
                  marginBottom: '8px'
                }}
              >
                Amount ({currency})
              </label>
              <input
                type="number"
                value={settleAmount}
                onChange={(e) => setSettleAmount(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  transition: 'all 0.2s',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
                }}
              />
            </div>

            {/* Notes input */}
            <div style={{ marginBottom: '20px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.3px',
                  marginBottom: '8px'
                }}
              >
                Notes (optional)
              </label>
              <textarea
                value={settleNotes}
                onChange={(e) => setSettleNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  minHeight: '80px',
                  resize: 'vertical',
                  fontFamily: 'Inter, sans-serif',
                  transition: 'all 0.2s',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
                }}
              />
            </div>

            {/* Action buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  padding: '10px 16px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  color: 'var(--text-secondary)',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textTransform: 'uppercase',
                  letterSpacing: '0.3px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSettle}
                style={{
                  padding: '10px 16px',
                  background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`,
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textTransform: 'uppercase',
                  letterSpacing: '0.3px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = `0 8px 16px ${accentColor}40`
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                Settle
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
