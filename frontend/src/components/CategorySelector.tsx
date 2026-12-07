import { EXPENSE_CATEGORIES, INCOME_SOURCES, getCategoryConfig } from '../config/categories'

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
  const selectStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 14px',
    backgroundColor: '#1f2937',
    border: '2px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '8px',
    color: 'white',
    fontSize: '14px',
    cursor: 'pointer',
  }

  if (mode === 'income') {
    const sources = Object.entries(INCOME_SOURCES)
    return (
      <select
        value={selectedCategory}
        onChange={(event) => onCategoryChange(event.target.value)}
        style={selectStyle}
      >
        {sources.map(([id, config]) => (
          <option key={id} value={id}>{config.icon} {config.label}</option>
        ))}
      </select>
    )
  }

  const selectedConfig = getCategoryConfig(selectedCategory)
  const subcategories = selectedConfig?.subcategories || []

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
      <select
        value={selectedCategory}
        onChange={(event) => {
          onCategoryChange(event.target.value)
          onSubcategoryChange?.('')
        }}
        style={selectStyle}
      >
        {Object.entries(EXPENSE_CATEGORIES).map(([id, config]) => (
          <option key={id} value={id}>{config.icon} {config.label}</option>
        ))}
      </select>

      <select
        value={selectedSubcategory || ''}
        onChange={(event) => onSubcategoryChange?.(event.target.value)}
        style={selectStyle}
      >
        <option value="">Select Subcategory</option>
        {subcategories.map((subcategory) => (
          <option key={subcategory.id} value={subcategory.id}>{subcategory.label}</option>
        ))}
      </select>
    </div>
  )
}
