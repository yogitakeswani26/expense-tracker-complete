# PaisaPilot Advanced Components Guide

Complete reference for all reusable advanced components with premium styling, animations, and dark theme support.

---

## 1. ComparisonCard

Displays two values side by side with percentage change and trend indicators.

### Features
- Side-by-side value comparison
- Percentage change badge with trend arrow
- Gradient backgrounds with hover effects
- Responsive grid layout

### Props
```typescript
interface ComparisonCardProps {
  label: string                    // Main card label
  value1: number                   // First value
  label1: string                   // First value label
  value2: number                   // Second value
  label2: string                   // Second value label
  changePercent: number            // Percentage change
  changeLabel?: string             // "vs last month" (default)
  currency?: string                // Currency symbol (default: '₹')
  variant?: 'success' | 'warning' | 'danger' | 'info'  // Color variant
  icon?: ReactNode                 // Optional icon
}
```

### Usage Example
```tsx
import ComparisonCard from './components/ComparisonCard'

<ComparisonCard
  label="Monthly Comparison"
  value1={45000}
  label1="This Month"
  value2={52000}
  label2="Last Month"
  changePercent={-13.5}
  variant="warning"
/>
```

---

## 2. InsightCard

Shows actionable insights with type icons, descriptions, and optional dismissible alerts.

### Features
- Type-based color coding (warning/success/info/danger)
- Animated floating icons
- Action button with modal support
- Dismissible alerts
- Top accent bar animation

### Props
```typescript
interface InsightCardProps {
  type: 'warning' | 'success' | 'info' | 'danger'
  icon: ReactNode                  // Display icon
  title: string                    // Insight title
  description: string              // Insight description
  actionLabel?: string             // Action button text
  onAction?: () => void            // Action handler
  badge?: string                   // Optional badge (e.g., "NEW")
  dismissible?: boolean            // Show dismiss button
  onDismiss?: () => void           // Dismiss handler
}
```

### Usage Example
```tsx
import InsightCard from './components/InsightCard'

<InsightCard
  type="warning"
  icon="⚠️"
  title="High Spending Alert"
  description="You've spent 85% of your monthly budget. Consider reducing expenses."
  actionLabel="View Details"
  onAction={() => navigate('/analytics')}
  badge="URGENT"
  dismissible
/>
```

---

## 3. CalendarDay

Heatmap-style calendar cell showing daily spending with intensity-based coloring.

### Features
- Dynamic heatmap coloring (green → yellow → orange → red)
- Hover tooltips with amount details
- Click handlers for day selection
- Optional icons and labels

### Props
```typescript
interface CalendarDayProps {
  date: Date | string              // Day date
  amount: number                   // Amount spent
  maxAmount: number                // Max amount for scaling
  currency?: string                // Currency symbol (default: '₹')
  onClick?: () => void             // Click handler
  icon?: ReactNode                 // Optional emoji/icon
  label?: string                   // Tooltip label
}
```

### Usage Example
```tsx
import CalendarDay from './components/CalendarDay'

<div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
  {dates.map(date => (
    <CalendarDay
      key={date}
      date={date}
      amount={dailyAmounts[date]}
      maxAmount={maxDailyAmount}
      onClick={() => handleDayClick(date)}
    />
  ))}
</div>
```

---

## 4. MoneyCard

Displays monetary amounts with optional trend indicators and size variants.

### Features
- Multiple variants (income/expense/savings/neutral)
- Gradient backgrounds matching variant
- Trend percentage with arrow
- Three size options (sm/md/lg)
- Animated floating background

### Props
```typescript
interface MoneyCardProps {
  amount: number                   // Amount to display
  label: string                    // Card label
  trendPercent?: number            // Trend percentage (default: 0)
  currency?: string                // Currency symbol (default: '₹')
  icon?: ReactNode                 // Optional icon
  variant?: 'income' | 'expense' | 'savings' | 'neutral'  // Color variant
  size?: 'sm' | 'md' | 'lg'        // Card size
  onClick?: () => void             // Click handler
}
```

### Usage Example
```tsx
import MoneyCard from './components/MoneyCard'

<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
  <MoneyCard
    amount={125000}
    label="Total Income"
    trendPercent={12}
    variant="income"
    size="lg"
  />
  <MoneyCard
    amount={45000}
    label="Total Expense"
    trendPercent={-5}
    variant="expense"
  />
  <MoneyCard
    amount={80000}
    label="Savings"
    trendPercent={8}
    variant="savings"
  />
</div>
```

---

## 5. StreakBadge

Shows current and best streak with animated fire emoji and particle effects.

### Features
- Current and best streak display
- Animated fire emoji with particle effects
- Best streak indicator with star badge
- Glow pulse animation
- Responsive sizing

### Props
```typescript
interface StreakBadgeProps {
  currentStreak: number            // Current streak count
  bestStreak: number               // Best streak count
  unit: 'days' | 'weeks' | 'months'  // Streak unit
  onClick?: () => void             // Click handler
  animated?: boolean               // Enable animations (default: true)
}
```

### Usage Example
```tsx
import StreakBadge from './components/StreakBadge'

<StreakBadge
  currentStreak={15}
  bestStreak={45}
  unit="days"
  onClick={() => navigate('/challenges')}
/>
```

---

## 6. UdhaarRow

Displays person-wise debts with settle functionality and modal.

### Features
- Person name with optional avatar
- "You Owe" vs "They Owe" labels
- Settle button with modal
- Modal with amount and notes input
- Hover animations

### Props
```typescript
interface UdhaarRowProps {
  personName: string               // Person's name
  personAvatar?: string            // Avatar URL
  amount: number                   // Debt amount
  type: 'owe' | 'owed'            // Debt type
  currency?: string                // Currency symbol (default: '₹')
  description?: string             // Optional description
  onSettle?: () => void            // Simple settle handler
  onSettle2?: (amount: number, notes: string) => void  // Modal settle handler
  settleButtonLabel?: string       // Button label (default: "Settle")
  variant?: 'primary' | 'secondary'  // Visual variant
}
```

### Usage Example
```tsx
import UdhaarRow from './components/UdhaarRow'

<UdhaarRow
  personName="Rahul"
  amount={5000}
  type="owe"
  description="Shared lunch expenses"
  onSettle2={(amount, notes) => handleSettle(amount, notes)}
/>
```

---

## 7. CustomCategoryInput

Category creation/editing with color picker and emoji icon selector.

### Features
- Category name validation (2-20 chars)
- Preset and custom color picker
- 32 emoji icon selector
- Real-time preview
- Create/Edit modes

### Props
```typescript
interface CustomCategoryInputProps {
  onSave: (category: { name: string; color: string; icon: string }) => void
  onCancel?: () => void            // Cancel handler
  initialName?: string             // Pre-filled name
  initialColor?: string            // Pre-filled color
  initialIcon?: string             // Pre-filled icon
  mode?: 'create' | 'edit'        // Component mode
}
```

### Usage Example
```tsx
import CustomCategoryInput from './components/CustomCategoryInput'

const [showForm, setShowForm] = useState(false)

{showForm && (
  <CustomCategoryInput
    mode="create"
    onSave={(category) => {
      createCategory(category)
      setShowForm(false)
    }}
    onCancel={() => setShowForm(false)}
  />
)}
```

---

## 8. DailyLimitProgress

Progress bar with daily spending limit tracking and warnings.

### Features
- Dynamic progress bar with threshold marker
- Status indicators (on track/warning/exceeded)
- Spent/Limit/Remaining details grid
- Warning and success messages
- 80% warning threshold (customizable)

### Props
```typescript
interface DailyLimitProgressProps {
  spent: number                    // Amount spent
  limit: number                    // Daily limit
  currency?: string                // Currency symbol (default: '₹')
  date?: Date | string             // Day date
  icon?: ReactNode                 // Optional icon
  category?: string                // Category name
  warningThreshold?: number        // Warning % (default: 0.8)
  showDetails?: boolean            // Show detail grid (default: true)
}
```

### Usage Example
```tsx
import DailyLimitProgress from './components/DailyLimitProgress'

<DailyLimitProgress
  spent={2500}
  limit={3000}
  category="Food & Dining"
  icon="🍔"
  date={new Date()}
/>
```

---

## Styling Features (All Components)

### Premium Design System
- **Glassmorphism**: Semi-transparent backgrounds with backdrop blur
- **Gradients**: Smooth linear and radial gradients
- **Dark Theme**: CSS variables for color consistency
- **Animations**: Smooth transitions and keyframe animations

### Available CSS Variables
```css
--bg-dark: #0f172a
--bg-darker: #0a0e27
--bg-card: #1a1f3a
--purple: #7c3aed
--green: #10b981
--red: #ef4444
--cyan: #06b6d4
--yellow: #f59e0b
--text-primary: #f1f5f9
--text-secondary: #94a3b8
```

### Built-in Animations
- `fadeIn`: 0.5s opacity fade with 20px slide
- `slideIn`: 0.5s horizontal slide
- `scaleIn`: 0.3s scale from 0.95
- `float`: Continuous up-down movement
- `shimmer`: Shimmer effect for progress bars
- `pulse`: Pulsing opacity
- `gradientShift`: Animated gradient background
- `bounce-in`: 0.5s scale and slide bounce
- `glow-pulse`: 2s box-shadow glow effect

---

## Responsive Design

All components are fully responsive and use:
- Flexible layouts with `display: flex` and `display: grid`
- Relative units for scalability
- Mobile-first approach
- Touch-friendly sizing (minimum 44px interactive elements)

### Mobile Breakpoints (Recommended)
```
- sm: < 640px
- md: 640px - 1024px
- lg: > 1024px
```

---

## Integration Example

Complete page using multiple components:

```tsx
import ComparisonCard from './components/ComparisonCard'
import InsightCard from './components/InsightCard'
import MoneyCard from './components/MoneyCard'
import StreakBadge from './components/StreakBadge'

export default function Dashboard() {
  return (
    <div style={{ padding: '24px', display: 'grid', gap: '20px' }}>
      {/* Header with streak */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Dashboard</h1>
        <StreakBadge currentStreak={15} bestStreak={45} unit="days" />
      </div>

      {/* Key metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <MoneyCard amount={125000} label="Income" variant="income" size="md" />
        <MoneyCard amount={45000} label="Expense" variant="expense" size="md" />
        <MoneyCard amount={80000} label="Savings" variant="savings" size="md" />
      </div>

      {/* Comparison */}
      <ComparisonCard
        label="Monthly Comparison"
        value1={45000}
        label1="This Month"
        value2={52000}
        label2="Last Month"
        changePercent={-13.5}
        variant="warning"
      />

      {/* Insights */}
      <div style={{ display: 'grid', gap: '12px' }}>
        <InsightCard
          type="warning"
          icon="⚠️"
          title="Budget Alert"
          description="You've spent 85% of your monthly budget."
          actionLabel="View"
        />
      </div>
    </div>
  )
}
```

---

## Accessibility Features

- Semantic HTML elements
- Proper color contrast ratios (WCAG AA)
- Keyboard navigation support
- Focus states on interactive elements
- ARIA labels where appropriate
- Touch-friendly sizing

---

## Performance Tips

1. **Memoization**: Use `React.memo()` for frequently re-rendered components
2. **Lazy Loading**: Import components on demand
3. **Animation Performance**: Use `transform` and `opacity` for smooth animations
4. **Image Optimization**: Use optimized avatars and icons

---

## Common Patterns

### Modal Handling
```tsx
const [showModal, setShowModal] = useState(false)

const handleAction = () => {
  // Handle action
  setShowModal(false)
}
```

### Color Variants
```tsx
const colorMap = {
  success: { bg: '#10b98126', text: '#10b981', accent: '#059669' },
  warning: { bg: '#f59e0b26', text: '#f59e0b', accent: '#d97706' },
  danger: { bg: '#ef444426', text: '#ef4444', accent: '#dc2626' },
  info: { bg: '#06b6d426', text: '#06b6d4', accent: '#0891b2' }
}
```

### Hover States
```tsx
onMouseEnter={(e) => {
  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
  e.currentTarget.style.transform = 'translateY(-4px)'
}}
onMouseLeave={(e) => {
  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
  e.currentTarget.style.transform = 'translateY(0)'
}}
```

---

## Browser Support

- Chrome/Edge: 90+
- Firefox: 88+
- Safari: 14+
- Mobile browsers: Latest versions

---

## Future Enhancements

- [ ] Dark/Light mode toggle integration
- [ ] Accessibility audit and improvements
- [ ] Additional emoji categories
- [ ] Animation preference settings
- [ ] Internationalization (i18n)
- [ ] Export/Share functionality
