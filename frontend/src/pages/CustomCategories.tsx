import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'
import { categoriesAPI } from '../api/categoriesAPI'
import Toast from '../components/Toast'
import { EXPENSE_CATEGORIES } from '../config/categories'

interface Category {
  id: string
  name: string
  icon: string
  color: string
  isCustom: boolean
  usageCount: number
}

export default function CustomCategories() {
  const navigate = useNavigate()
  const { token } = useAuthStore()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [newIcon, setNewIcon] = useState('📌')
  const [newColor, setNewColor] = useState('#7c3aed')
  const [savingCategoryId, setSavingCategoryId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const availableIcons = ['🍔', '🚗', '🎮', '⚡', '🛍️', '💊', '📚', '🏥', '✈️', '🎓', '💇', '🏠', '🎬', '📱', '🎵']
  const availableColors = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6']

  useEffect(() => {
    if (!token) navigate('/login')
    else load()
  }, [token, navigate])

  const load = async () => {
    try {
      setLoading(true)
      const response = await categoriesAPI.getCustomCategories()
      if (response?.categories) {
        const formattedCategories = response.categories.map((cat: any) => ({
          id: cat._id || cat.id,
          name: cat.name,
          icon: cat.icon || '📌',
          color: cat.color || '#7c3aed',
          isCustom: true,
          usageCount: cat.usageCount || 0
        }))
        setCategories(formattedCategories)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load categories'
      console.error('Error loading categories:', error)
      setToast({ message, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleAddCategory = async () => {
    if (!newName || !newName.trim()) {
      setToast({ message: 'Category name is required', type: 'error' })
      return
    }

    try {
      await categoriesAPI.createCategory(newName, newIcon, newColor, 'other', '')
      setToast({ message: 'Category created successfully', type: 'success' })
      setNewName('')
      setNewIcon('📌')
      setNewColor('#7c3aed')
      await load()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create category'
      setToast({ message, type: 'error' })
    }
  }

  const handleSave = async (category: Category) => {
    const name = category.name.trim()
    if (name.length < 2) {
      setToast({ message: 'Category name must be at least 2 characters', type: 'error' })
      return
    }

    try {
      setSavingCategoryId(category.id)
      await categoriesAPI.updateCategory(category.id, { name })
      setToast({ message: 'Category updated successfully', type: 'success' })
      await load()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update category'
      setToast({ message, type: 'error' })
    } finally {
      setSavingCategoryId(null)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await categoriesAPI.deleteCategory(id)
      setToast({ message: 'Category deleted successfully', type: 'success' })
      await load()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete category'
      setToast({ message, type: 'error' })
    }
  }

  const handleEdit = (id: string, name: string) => {
    setCategories(current => current.map(category =>
      category.id === id ? { ...category, name } : category
    ))
  }

  if (loading) {
    return (
      <div className="app-sidebar-layout" style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a' }}>
        <Sidebar />
        <div className="app-sidebar-content" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  const builtInCategories: Category[] = Object.entries(EXPENSE_CATEGORIES).map(([id, category]) => ({
    id,
    name: category.label,
    icon: category.icon,
    color: category.solidColor,
    isCustom: false,
    usageCount: 0,
  }))
  const customCategories = categories.filter(c => c.isCustom)

  return (
    <div className="app-sidebar-layout" style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar />
      <div className="app-sidebar-content" style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px', animation: 'fadeIn 0.6s ease-out' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>
            🏷️ Categories
          </h1>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>
            Manage your expense categories with custom icons and colors
          </p>
        </div>

        {/* Create New Category */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.08) 100%)',
          border: '1px solid rgba(124,58,237,0.2)',
          borderRadius: '20px',
          padding: '28px',
          marginBottom: '32px',
          backdropFilter: 'blur(10px)',
          animation: 'slideIn 0.6s ease-out'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px' }}>
            Create New Category
          </h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '12px',
            alignItems: 'end'
          }}>
            {/* Name Input */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#f1f5f9', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '6px' }}>
                Category Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Groceries"
                style={{
                  width: '100%',
                  background: 'rgba(26,31,58,0.8)',
                  border: '1px solid rgba(124,58,237,0.3)',
                  borderRadius: '10px',
                  padding: '10px',
                  color: '#f1f5f9',
                  fontSize: '14px',
                  transition: 'all 0.3s'
                }}
              />
            </div>

            {/* Icon Selector */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#f1f5f9', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '6px' }}>
                Icon
              </label>
              <select
                value={newIcon}
                onChange={(e) => setNewIcon(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(26,31,58,0.8)',
                  border: '1px solid rgba(124,58,237,0.3)',
                  borderRadius: '10px',
                  padding: '10px',
                  color: '#f1f5f9',
                  fontSize: '20px',
                  cursor: 'pointer'
                }}
              >
                {availableIcons.map(icon => <option key={icon} value={icon}>{icon}</option>)}
              </select>
            </div>

            {/* Color Picker */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#f1f5f9', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '6px' }}>
                Color
              </label>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {availableColors.map(color => (
                  <button
                    key={color}
                    onClick={() => setNewColor(color)}
                    style={{
                      width: '32px',
                      height: '32px',
                      background: color,
                      border: newColor === color ? '3px solid white' : '1px solid rgba(255,255,255,0.3)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.3s'
                    }}
                    title={color}
                  />
                ))}
              </div>
            </div>

            {/* Preview */}
            <div style={{
              background: `${newColor}20`,
              border: `2px solid ${newColor}`,
              borderRadius: '10px',
              padding: '8px',
              textAlign: 'center'
            }}>
              <span style={{ fontSize: '24px' }}>{newIcon}</span>
              <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px', textTransform: 'capitalize' }}>
                Preview
              </p>
            </div>

            {/* Add Button */}
            <button
              onClick={handleAddCategory}
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 20px',
                color: 'white',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
              }}
            >
              + Create
            </button>
          </div>
        </div>

        {/* Built-in Categories */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#f1f5f9', marginBottom: '16px' }}>
            📌 Built-in Categories
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '16px'
          }}>
            {builtInCategories.map((category, idx) => (
              <div
                key={category.id}
                style={{
                  background: `linear-gradient(135deg, ${category.color}15 0%, rgba(26,31,58,0.8) 100%)`,
                  border: `1.5px solid ${category.color}40`,
                  borderRadius: '14px',
                  padding: '16px',
                  animation: `slideIn 0.5s ease-out ${idx * 0.05}s backwards`,
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
                  ;(e.currentTarget as HTMLDivElement).style.borderColor = category.color
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                  ;(e.currentTarget as HTMLDivElement).style.borderColor = `${category.color}40`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span style={{ fontSize: '32px' }}>{category.icon}</span>
                  <div style={{
                    background: 'rgba(124,58,237,0.2)',
                    border: '1px solid rgba(124,58,237,0.5)',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: '600',
                    color: '#7c3aed'
                  }}>
                    Built-in
                  </div>
                </div>
                <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9', marginBottom: '4px' }}>
                  {category.name}
                </p>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Available for expenses
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Categories */}
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#f1f5f9', marginBottom: '16px' }}>
            ✨ Your Custom Categories ({customCategories.length})
          </h2>
          {customCategories.length > 0 ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '16px'
            }}>
              {customCategories.map((category, idx) => (
                <div
                  key={category.id}
                  style={{
                    background: `linear-gradient(135deg, ${category.color}15 0%, rgba(26,31,58,0.8) 100%)`,
                    border: `1.5px solid ${category.color}60`,
                    borderRadius: '14px',
                    padding: '16px',
                    animation: `slideIn 0.5s ease-out ${(idx + builtInCategories.length) * 0.05}s backwards`,
                    transition: 'all 0.3s',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = category.color
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = `${category.color}60`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <span style={{ fontSize: '32px' }}>{category.icon}</span>
                    <div style={{
                      background: 'rgba(16,185,129,0.2)',
                      border: '1px solid rgba(16,185,129,0.5)',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: '600',
                      color: '#10b981'
                    }}>
                      Custom
                    </div>
                  </div>

                  <input
                    type="text"
                    value={category.name}
                    onChange={(e) => handleEdit(category.id, e.target.value)}
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#f1f5f9',
                      padding: '0 0 4px 0',
                      marginBottom: '4px',
                      borderBottom: `1px solid ${category.color}40`,
                      transition: 'all 0.3s',
                      cursor: 'pointer'
                    }}
                    onFocus={(e) => {
                      (e.currentTarget as HTMLInputElement).style.borderBottomColor = category.color
                    }}
                  />

                  <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '12px' }}>
                    Used {category.usageCount} times
                  </p>

                  <button
                    onClick={() => handleSave(category)}
                    disabled={savingCategoryId === category.id}
                    style={{
                      width: '100%',
                      background: 'rgba(16,185,129,0.1)',
                      border: '1px solid rgba(16,185,129,0.5)',
                      borderRadius: '8px',
                      padding: '8px',
                      marginBottom: '8px',
                      color: '#10b981',
                      fontWeight: '600',
                      cursor: savingCategoryId === category.id ? 'wait' : 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    {savingCategoryId === category.id ? 'Saving...' : 'Save Changes'}
                  </button>

                  <button
                    onClick={() => handleDelete(category.id)}
                    style={{
                      width: '100%',
                      background: 'rgba(239,68,68,0.1)',
                      border: '1px solid rgba(239,68,68,0.5)',
                      borderRadius: '8px',
                      padding: '8px',
                      color: '#ef4444',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      fontSize: '12px'
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.2)'
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.1)'
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.08) 100%)',
              border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: '14px',
              padding: '40px 24px',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '36px', marginBottom: '12px' }}>✨</p>
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9', marginBottom: '8px' }}>
                No custom categories yet
              </p>
              <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                Create your first custom category above
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        select {
          font-family: 'Inter', sans-serif;
        }
        select option {
          background: #1a1f3a;
          color: #f1f5f9;
        }
      `}</style>
    </div>
  )
}
