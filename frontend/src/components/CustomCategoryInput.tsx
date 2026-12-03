import { useState } from 'react'
import { ChevronDown, X } from 'lucide-react'

interface CustomCategoryInputProps {
  onSave: (category: { name: string; color: string; icon: string }) => void
  onCancel?: () => void
  initialName?: string
  initialColor?: string
  initialIcon?: string
  mode?: 'create' | 'edit'
}

const PRESET_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
  '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
  '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#ec4899'
]

const ICON_EMOJIS = [
  '🍔', '🍕', '☕', '🍜', '🍱', '🥗', '🍰', '🍩',
  '🏠', '🚗', '✈️', '🎮', '🎬', '📚', '👕', '👟',
  '💊', '🏥', '🎓', '📱', '💻', '⚡', '🔧', '💍',
  '🎁', '🌹', '🎂', '🎉', '🏋️', '🧘', '🧘‍♀️', '🛒'
]

export default function CustomCategoryInput({
  onSave,
  onCancel,
  initialName = '',
  initialColor = '#7c3aed',
  initialIcon = '📁',
  mode = 'create'
}: CustomCategoryInputProps) {
  const [name, setName] = useState(initialName)
  const [selectedColor, setSelectedColor] = useState(initialColor)
  const [selectedIcon, setSelectedIcon] = useState(initialIcon)
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showIconPicker, setShowIconPicker] = useState(false)
  const [customColor, setCustomColor] = useState(initialColor)
  const [error, setError] = useState('')

  const handleSave = () => {
    if (!name.trim()) {
      setError('Category name is required')
      return
    }
    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters')
      return
    }
    if (name.trim().length > 20) {
      setError('Name must be less than 20 characters')
      return
    }

    onSave({
      name: name.trim(),
      color: selectedColor,
      icon: selectedIcon
    })
  }

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.95) 0%, rgba(10, 14, 39, 0.95) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '16px',
        padding: '20px',
        backdropFilter: 'blur(10px)',
        animation: 'scaleIn 0.3s ease-out'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>
          {mode === 'create' ? 'Create Custom Category' : 'Edit Category'}
        </h2>
        {onCancel && (
          <button
            onClick={onCancel}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '20px',
              padding: '0'
            }}
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Name Input */}
      <div style={{ marginBottom: '18px' }}>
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
          Category Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
          placeholder="e.g., Groceries, Utilities..."
          style={{
            width: '100%',
            padding: '10px 12px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: error ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            fontSize: '14px',
            transition: 'all 0.2s',
            boxSizing: 'border-box',
            fontFamily: 'Inter, sans-serif'
          }}
          onFocus={(e) => {
            if (!error) {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)'
            }
          }}
          onBlur={(e) => {
            if (!error) {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
            }
          }}
        />
        {error && (
          <div style={{ fontSize: '11px', color: '#ef4444', marginTop: '6px', fontWeight: '500' }}>
            {error}
          </div>
        )}
      </div>

      {/* Preview */}
      <div style={{ marginBottom: '18px' }}>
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
          Preview
        </label>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px',
            backgroundColor: `${selectedColor}20`,
            border: `1px solid ${selectedColor}60`,
            borderRadius: '8px'
          }}
        >
          <div
            style={{
              fontSize: '28px',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: `${selectedColor}40`,
              borderRadius: '8px'
            }}
          >
            {selectedIcon}
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
              {name || 'Category name'}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Custom Category
            </div>
          </div>
        </div>
      </div>

      {/* Color Picker */}
      <div style={{ marginBottom: '18px', position: 'relative' }}>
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
          Color
        </label>
        <button
          onClick={() => {
            setShowColorPicker(!showColorPicker)
            setShowIconPicker(false)
          }}
          style={{
            width: '100%',
            padding: '10px 12px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '4px',
                backgroundColor: selectedColor,
                border: '2px solid rgba(255, 255, 255, 0.2)'
              }}
            />
            <span>
              {PRESET_COLORS.includes(selectedColor) ? 'Preset Color' : 'Custom Color'}
            </span>
          </div>
          <ChevronDown size={16} />
        </button>

        {showColorPicker && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              marginTop: '8px',
              backgroundColor: 'rgba(26, 31, 58, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '8px',
              padding: '12px',
              backdropFilter: 'blur(10px)',
              zIndex: 100,
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
            }}
          >
            {/* Preset colors */}
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase' }}>
                Preset Colors
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => {
                      setSelectedColor(color)
                      setShowColorPicker(false)
                    }}
                    style={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      backgroundColor: color,
                      border: selectedColor === color ? '3px solid white' : '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.1)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)'
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Custom color input */}
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase' }}>
                Custom Color
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  style={{
                    width: '44px',
                    height: '32px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                />
                <button
                  onClick={() => {
                    setSelectedColor(customColor)
                    setShowColorPicker(false)
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    backgroundColor: 'rgba(124, 58, 237, 0.3)',
                    border: '1px solid rgba(124, 58, 237, 0.6)',
                    borderRadius: '6px',
                    color: '#7c3aed',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    textTransform: 'uppercase',
                    letterSpacing: '0.3px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(124, 58, 237, 0.5)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(124, 58, 237, 0.3)'
                  }}
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Icon Picker */}
      <div style={{ marginBottom: '18px', position: 'relative' }}>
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
          Icon
        </label>
        <button
          onClick={() => {
            setShowIconPicker(!showIconPicker)
            setShowColorPicker(false)
          }}
          style={{
            width: '100%',
            padding: '10px 12px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '20px' }}>{selectedIcon}</span>
            <span>Select Icon</span>
          </div>
          <ChevronDown size={16} />
        </button>

        {showIconPicker && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              marginTop: '8px',
              backgroundColor: 'rgba(26, 31, 58, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '8px',
              padding: '12px',
              backdropFilter: 'blur(10px)',
              zIndex: 100,
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
              maxHeight: '200px',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px' }}>
              {ICON_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    setSelectedIcon(emoji)
                    setShowIconPicker(false)
                  }}
                  style={{
                    width: '100%',
                    aspectRatio: '1 / 1',
                    fontSize: '24px',
                    backgroundColor: selectedIcon === emoji ? `${selectedColor}40` : 'rgba(255, 255, 255, 0.05)',
                    border: selectedIcon === emoji ? `2px solid ${selectedColor}` : '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)'
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: onCancel ? '1fr 1fr' : '1fr', gap: '12px', marginTop: '20px' }}>
        {onCancel && (
          <button
            onClick={onCancel}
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
        )}
        <button
          onClick={handleSave}
          style={{
            padding: '10px 16px',
            background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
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
            e.currentTarget.style.boxShadow = '0 8px 16px rgba(124, 58, 237, 0.4)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = 'none'
          }}
        >
          {mode === 'create' ? 'Create' : 'Save'} Category
        </button>
      </div>
    </div>
  )
}
