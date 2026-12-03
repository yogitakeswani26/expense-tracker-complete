# PaisaPilot Frontend-Backend Integration Guide

## Quick Start for Developers

### Understanding the Architecture

```
Backend API (Express + MongoDB)
         ↓
API Client Files (fetch wrapper)
         ↓
React Pages (UI + State Management)
         ↓
Components (Reusable UI)
```

---

## How to Add a New API Endpoint

### Step 1: Create API Client File

Create a new file in `frontend/src/api/yourFeatureAPI.ts`:

```typescript
import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const yourFeatureAPI = {
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/your-feature`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch your feature')
    return response.json()
  },

  async create(data: any) {
    const response = await fetch(`${API_BASE_URL}/your-feature`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to create item')
    return response.json()
  },

  async update(id: string, data: any) {
    const response = await fetch(`${API_BASE_URL}/your-feature/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to update item')
    return response.json()
  },

  async delete(id: string) {
    const response = await fetch(`${API_BASE_URL}/your-feature/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to delete item')
    return response.json()
  },
}
```

### Step 2: Create/Update React Page

```typescript
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'
import { yourFeatureAPI } from '../api/yourFeatureAPI'
import Toast from '../components/Toast'

export default function YourFeaturePage() {
  const navigate = useNavigate()
  const { token } = useAuthStore()
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!token) navigate('/login')
    else load()
  }, [token, navigate])

  const load = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await yourFeatureAPI.getAll()
      setData(response.items || [])
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load data'
      console.error('Error:', error)
      setError(message)
      setToast({ message, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (newItem: any) => {
    try {
      setSubmitting(true)
      await yourFeatureAPI.create(newItem)
      setToast({ message: 'Item created successfully', type: 'success' })
      load()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create'
      setToast({ message, type: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      setSubmitting(true)
      await yourFeatureAPI.delete(id)
      setToast({ message: 'Item deleted successfully', type: 'success' })
      load()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete'
      setToast({ message, type: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a' }}>
        <Sidebar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar />
      <div style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        {/* Your UI here */}
      </div>
    </div>
  )
}
```

### Step 3: Add Route to App.tsx

```typescript
import YourFeaturePage from './pages/YourFeaturePage'

// In Routes component:
<Route path="/your-feature" element={isAuth ? <YourFeaturePage /> : <Navigate to="/login" />} />
```

### Step 4: Update Sidebar Navigation

```typescript
// In Sidebar.tsx items array:
{ icon: '🎯', label: 'Your Feature', path: '/your-feature' },
```

---

## API Response Patterns

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

---

## Common Patterns

### Form Validation
```typescript
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault()
  
  if (!field1 || !field2) {
    setToast({ message: 'All fields required', type: 'error' })
    return
  }
  
  // Proceed with API call
}
```

### Date Filtering
```typescript
const handleDateFilter = async (startDate: string, endDate: string) => {
  try {
    setLoading(true)
    const response = await API.get(filters: {startDate, endDate})
    setData(response.data)
  } catch (error) {
    // Handle error
  } finally {
    setLoading(false)
  }
}
```

### Pagination
```typescript
const [page, setPage] = useState(1)
const [pageSize, setPageSize] = useState(10)

const load = async () => {
  const response = await API.getAll({page, pageSize})
  setData(response.items)
  setTotal(response.total)
}
```

---

## State Management Best Practices

### Loading State
```typescript
// Use boolean for simple loading
const [loading, setLoading] = useState(true)

// Use enum for complex states
const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
```

### Error Handling
```typescript
const [error, setError] = useState<string | null>(null)

try {
  setError(null) // Clear previous errors
  // API call
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown error'
  setError(message)
  setToast({ message, type: 'error' })
}
```

### Toast Notifications
```typescript
// Auto-dismiss after 3 seconds in Toast component
setTimeout(() => onClose(), 3000)

// Manual close
<Toast 
  message="Success!" 
  type="success" 
  onClose={() => setToast(null)} 
/>
```

---

## Authentication

### Token Storage
```typescript
// Stored in localStorage
localStorage.getItem('token')
localStorage.setItem('token', newToken)
localStorage.removeItem('token')
```

### Token in Requests
```typescript
// All API calls include Bearer token
headers: {
  'Authorization': `Bearer ${getToken()}`,
  'Content-Type': 'application/json'
}
```

### Token Refresh
```typescript
// On 401/403, user is logged out automatically
if (error.response?.status === 401 || error.response?.status === 403) {
  localStorage.removeItem('token')
  window.location.href = '/login'
}
```

---

## TypeScript Patterns

### API Response Types
```typescript
interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

interface User {
  id: string
  name: string
  email: string
}

const response: ApiResponse<User> = await userAPI.getProfile()
```

### Component Props
```typescript
interface PageProps {
  id?: string
  onSuccess?: () => void
}

interface ListProps<T> {
  items: T[]
  loading: boolean
  onDelete: (id: string) => void
}
```

---

## Performance Tips

### Memoization
```typescript
import { useMemo, useCallback } from 'react'

const memoizedData = useMemo(() => {
  return expensiveCalculation(data)
}, [data])

const handleDelete = useCallback((id: string) => {
  // Handler code
}, [])
```

### Lazy Loading
```typescript
import { lazy, Suspense } from 'react'

const HeavyComponent = lazy(() => import('./HeavyComponent'))

<Suspense fallback={<Loading />}>
  <HeavyComponent />
</Suspense>
```

### Request Debouncing
```typescript
import { useEffect, useState } from 'react'

const [searchQuery, setSearchQuery] = useState('')

useEffect(() => {
  const timer = setTimeout(() => {
    if (searchQuery) load(searchQuery)
  }, 500)

  return () => clearTimeout(timer)
}, [searchQuery])
```

---

## Testing API Calls

### Mock API for Testing
```typescript
// In test file
jest.mock('../api/yourFeatureAPI', () => ({
  yourFeatureAPI: {
    getAll: jest.fn().mockResolvedValue({
      items: [{ id: '1', name: 'Test' }]
    })
  }
}))
```

### Test Component
```typescript
it('should load data on mount', async () => {
  render(<YourComponent />)
  
  await waitFor(() => {
    expect(screen.getByText('Test')).toBeInTheDocument()
  })
})
```

---

## Debugging Tips

### Network Tab
1. Open DevTools → Network tab
2. Filter by XHR
3. Check request headers for Authorization token
4. Check response status and body

### Console Logging
```typescript
console.log('Request:', { url, method, headers })
console.log('Response:', response)
console.log('Error:', error.message)
```

### React DevTools
1. Install React DevTools browser extension
2. Inspect component state and props
3. Track state changes over time

---

## Common Issues & Solutions

### CORS Errors
- **Issue**: Request blocked by CORS policy
- **Solution**: Backend already configured, check request origin

### 401 Unauthorized
- **Issue**: Token missing or invalid
- **Solution**: Check localStorage, re-authenticate if needed

### Network Timeout
- **Issue**: API request hangs
- **Solution**: Add timeout to fetch, show error message

### State Not Updating
- **Issue**: State changes not reflecting
- **Solution**: Check if using correct setState syntax, verify dependency array

### Memory Leak Warning
- **Issue**: Warning when component unmounts
- **Solution**: Cancel requests in useEffect cleanup

```typescript
useEffect(() => {
  let isMounted = true
  
  load().then(() => {
    if (isMounted) setData(response)
  })
  
  return () => { isMounted = false }
}, [])
```

---

## Code Style Guidelines

### File Naming
- API files: `featureAPI.ts` (camelCase)
- Pages: `FeaturePage.tsx` (PascalCase)
- Components: `Feature.tsx` (PascalCase)
- Utils: `feature.ts` (camelCase)

### Component Structure
```typescript
// 1. Imports
import { ... } from '...'

// 2. Types/Interfaces
interface Props { ... }

// 3. Component
export default function Component() {
  // State
  const [data, setData] = useState()
  
  // Effects
  useEffect(() => { ... }, [])
  
  // Handlers
  const handle... = () => { ... }
  
  // Render
  return (...)
}
```

---

## Resources

### Documentation
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

### Tools
- Postman - API testing
- VS Code - Code editor
- React DevTools - Browser extension
- Redux DevTools - State debugging

---

## Checklist for New Feature

- [ ] Backend API endpoint ready
- [ ] API client file created
- [ ] Page component created
- [ ] Error handling implemented
- [ ] Loading states added
- [ ] Toast notifications working
- [ ] Form validation complete
- [ ] Route added to App.tsx
- [ ] Sidebar menu updated
- [ ] TypeScript types defined
- [ ] Tests written
- [ ] Code reviewed

---

**Last Updated**: 2026-12-03
**Author**: Claude AI
**Version**: 1.0
