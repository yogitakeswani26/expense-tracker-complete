import { useState, useRef, useEffect } from 'react'
import { EXPENSE_CATEGORIES, INCOME_SOURCES, getCategoryConfig, getIncomeSourceConfig } from '../config/categories'

interface CategorySelectorProps {
  mode: 'expense' | 'income'
  selectedCategory: string
  selectedSubcategory?: string
  onCategoryChange: (category: string) => void
  onSubcategoryChange?: (subcategory: string) => void
}

export default function CategorySelector({
  mode,
  selectedCategory,
  selectedSubcategory,
  onCategoryChange,
  onSubcategoryChange
}: CategorySelectorProps) {
  const [showMainDropdown, setShowMainDropdown] = useState(false)
  const [showSubDropdown, setShowSubDropdown] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const mainDropdownRef = useRef<HTMLDivElement>(null)
  const subDropdownRef = useRef<HTMLDivElement>(null)

  const categories = mode === 'expense' ? EXPENSE_CATEGORIES : INCOME_SOURCES
  const selectedConfig = mode === 'expense'
    ? getCategoryConfig(selectedCategory)
    : getIncomeSourceConfig(selectedCategory)

  // Filter categories based on search
  const filteredCategories = Object.entries(categories).filter(([_, config]) =>
    config.label.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Get subcategories for selected category
  const subcategories = mode === 'expense' && selectedConfig
    ? (selectedConfig as any).subcategories || []
    : []

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mainDropdownRef.current && !mainDropdownRef.current.contains(event.target as Node)) {
        setShowMainDropdown(false)
      }
      if (subDropdownRef.current && !subDropdownRef.current.contains(event.target as Node)) {
        setShowSubDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleCategorySelect = (categoryId: string) => {
    onCategoryChange(categoryId)
    setShowMainDropdown(false)
    setSearchQuery('')

    // Reset subcategory when changing main category
    if (onSubcategoryChange) {
      onSubcategoryChange('')
    }
  }

  const handleSubcategorySelect = (subcategoryId: string) => {
    if (onSubcategoryChange) {
      onSubcategoryChange(subcategoryId)
    }
    setShowSubDropdown(false)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: mode === 'expense' ? '1fr 1fr' : '1fr', gap: '12px' }}>
      {/* Main Category Selector */}
      <div ref={mainDropdownRef} style={{ position: 'relative' }}>
        <button
          onClick={() => setShowMainDropdown(!showMainDropdown)}
          style={{
            width: '100%',
            padding: '12px 14px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '2px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '8px',
            color: 'white',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: '500'
          }}
          onFocus={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)'
          }}
          onBlur={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>{selectedConfig?.icon || '📦'}</span>
            <span>{selectedConfig?.label || 'Select Category'}</span>
          </div>
          <span style={{ fontSize: '12px', opacity: 0.7 }}>▼</span>
        </button>

        {/* Main Category Dropdown */}
        {showMainDropdown && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '4px',
            backgroundColor: '#1f2937',
            border: '2px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '8px',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.4)',
            zIndex: 1000,
            maxHeight: '300px',
            overflowY: 'auto'
          }}>
            {/* Search Input */}
            <div style={{ padding: '8px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <input
                type="text"
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '6px',
                  color: 'white',
                  fontSize: '12px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Category List */}
            {filteredCategories.map(([categoryId, config]) => (
              <button
                key={categoryId}
                onClick={() => handleCategorySelect(categoryId)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  backgroundColor: selectedCategory === categoryId ? 'rgba(124, 58, 237, 0.3)' : 'transparent',
                  border: 'none',
                  textAlign: 'left',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease',
                  borderLeft: selectedCategory === categoryId ? '3px solid #7c3aed' : '3px solid transparent'
                }}
                onMouseEnter={(e) => {
                  if (selectedCategory !== categoryId) {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedCategory !== categoryId) {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }
                }}
              >
                <span style={{ fontSize: '16px' }}>{config.icon}</span>
                <span>{config.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Subcategory Selector (only for expense) */}
      {mode === 'expense' && subcategories.length > 0 && (
        <div ref={subDropdownRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setShowSubDropdown(!showSubDropdown)}
            style={{
              width: '100%',
              padding: '12px 14px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '2px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '8px',
              color: 'white',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontWeight: '500'
            }}
            onFocus={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📂</span>
              <span>
                {selectedSubcategory
                  ? subcategories.find(s => s.id === selectedSubcategory)?.label
                  : 'Select Subcategory'}
              </span>
            </div>
            <span style={{ fontSize: '12px', opacity: 0.7 }}>▼</span>
          </button>

          {/* Subcategory Dropdown */}
          {showSubDropdown && (
            <div style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              marginTop: '4px',
              backgroundColor: '#1f2937',
              border: '2px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '8px',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.4)',
              zIndex: 1000,
              maxHeight: '250px',
              overflowY: 'auto'
            }}>
              {subcategories.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => handleSubcategorySelect(sub.id)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    backgroundColor: selectedSubcategory === sub.id ? 'rgba(124, 58, 237, 0.3)' : 'transparent',
                    border: 'none',
                    textAlign: 'left',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '13px',
                    transition: 'all 0.2s ease',
                    borderLeft: selectedSubcategory === sub.id ? '3px solid #7c3aed' : '3px solid transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedSubcategory !== sub.id) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedSubcategory !== sub.id) {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }
                  }}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
