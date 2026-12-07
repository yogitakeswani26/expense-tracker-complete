import { useState, useEffect } from 'react'

interface ToastMessage {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

interface ToastProps {
  message?: string
  type?: 'success' | 'error' | 'info'
  onClose?: () => void
}

let toastId = 0

export const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
  const event = new CustomEvent('show-toast', {
    detail: {
      id: `toast-${toastId++}`,
      message,
      type
    }
  })
  window.dispatchEvent(event)
}

export default function Toast({ message, type = 'info', onClose }: ToastProps) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  useEffect(() => {
    const handleShowToast = (e: Event) => {
      const event = e as CustomEvent
      const toast = event.detail as ToastMessage
      setToasts(prev => [...prev, toast])

      // Auto-remove after 3 seconds
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== toast.id))
      }, 3000)
    }

    window.addEventListener('show-toast', handleShowToast)
    return () => window.removeEventListener('show-toast', handleShowToast)
  }, [])

  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    }}>
      {message && (
        <div
          onClick={onClose}
          style={{
            background: type === 'success'
              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
              : type === 'error'
                ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                : 'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)',
            color: 'white',
            padding: '14px 20px',
            borderRadius: '10px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
            fontSize: '13px',
            fontWeight: 600,
            cursor: onClose ? 'pointer' : 'default',
          }}
        >
          {message}
        </div>
      )}
      {toasts.map(toast => {
        const bgColor = {
          success: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          error: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          info: 'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)'
        }[toast.type]

        const icon = {
          success: '✅',
          error: '❌',
          info: 'ℹ️'
        }[toast.type]

        return (
          <div
            key={toast.id}
            style={{
              background: bgColor,
              color: 'white',
              padding: '14px 20px',
              borderRadius: '10px',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
              backdropFilter: 'blur(10px)',
              fontSize: '13px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              animation: 'slideIn 0.3s ease-out',
              minWidth: '250px'
            }}
          >
            <span>{icon}</span>
            <span>{toast.message}</span>
          </div>
        )
      })}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  )
}
