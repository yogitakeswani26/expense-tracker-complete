# Category Constants - Quick Reference

## File Locations

- **Constants**: `/backend/src/constants/categories.ts`
- **Migration Tool**: `/backend/src/utils/categoryMigration.ts`
- **Migration Script**: `/backend/src/migrations/001_category_structure.ts`
- **Usage Examples**: `/backend/src/examples/CATEGORY_USAGE_EXAMPLES.ts`
- **Full Guide**: `/backend/CATEGORY_MIGRATION.md`

## Quick Import

```typescript
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  getMainCategories,
  getSubcategories,
  isValidMainCategory,
  isValidSubCategory,
  getCategoryMetadata,
  mapLegacyCategory,
} from '../constants/categories';
```

## Common Operations

### 1. Get All Expense Categories

```typescript
const categories = getMainCategories();
// Returns: [{ id: 'FOOD', label: 'Food & Dining', icon: '🍕', color: '#dc2626' }, ...]
```

### 2. Get Subcategories for a Category

```typescript
const subs = getSubcategories('Food & Dining');
// Returns: ['Restaurants', 'Groceries', 'Coffee & Snacks', ...]
```

### 3. Validate Expense Category

```typescript
const isValid = isValidSubCategory('Food & Dining', 'Restaurants');
// Returns: true or false
```

### 4. Get Category with Full Metadata

```typescript
const metadata = getCategoryMetadata('Food & Dining');
// Returns: {
//   id: 'FOOD',
//   label: 'Food & Dining',
//   icon: '🍕',
//   color: '#dc2626',
//   description: '...',
//   subcategories: [...]
// }
```

### 5. Work with Income Sources

```typescript
const sources = getIncomeSources();
const subSources = getIncomeSubcategories('Salary');
const isValid = isValidIncomeSource('Salary');
```

### 6. Handle Legacy Data

```typescript
const mapped = mapLegacyCategory('food');
// Returns: { main_category: 'Food & Dining', sub_category: 'Restaurants' }

const incomeSource = mapLegacyIncomeSource('salary');
// Returns: 'Salary'
```

## Running Migrations

### Dry Run (Safe Preview)
```bash
npm run migrate:dry-run
```

### Apply Migration
```bash
npm run migrate
```

### Rollback
```bash
npm run migrate:rollback
```

## Category Structure at a Glance

```
EXPENSE_CATEGORIES = {
  FOOD: {
    id: 'FOOD',
    label: 'Food & Dining',
    icon: '🍕',
    color: '#dc2626',
    description: '...',
    subcategories: ['Restaurants', 'Groceries', ...]
  },
  TRANSPORT: { ... },
  SHOPPING: { ... },
  ENTERTAINMENT: { ... },
  UTILITIES: { ... },
  HEALTHCARE: { ... },
  EDUCATION: { ... },
  HOUSING: { ... },
  INSURANCE: { ... },
  PERSONAL: { ... },
  GIFTS: { ... },
  OTHER: { ... }
}

INCOME_CATEGORIES = {
  SALARY: { ... },
  BUSINESS: { ... },
  INVESTMENTS: { ... },
  OTHER: { ... }
}

PAYMENT_METHODS = {
  CASH: { ... },
  CREDIT_CARD: { ... },
  DEBIT_CARD: { ... },
  UPI: { ... },
  BANK_TRANSFER: { ... },
  WALLET: { ... },
  CHEQUE: { ... },
  CRYPTOCURRENCY: { ... }
}
```

## Validation Functions

| Function | Purpose | Returns |
|----------|---------|---------|
| `isValidMainCategory(label)` | Check if main category exists | boolean |
| `isValidMainCategoryId(id)` | Check if category ID exists | boolean |
| `isValidSubCategory(main, sub)` | Check if subcategory valid for main | boolean |
| `isValidSubCategoryById(id, sub)` | Check subcategory using ID | boolean |
| `isValidIncomeSource(label)` | Check if income source valid | boolean |
| `isValidIncomeSourceId(id)` | Check income source ID | boolean |
| `isValidPaymentMethod(label)` | Check if payment method valid | boolean |
| `isValidPaymentMethodId(id)` | Check payment method ID | boolean |

## Getter Functions

| Function | Purpose | Returns |
|----------|---------|---------|
| `getMainCategories()` | Get all expense categories | Array |
| `getMainCategoryByLabel(label)` | Get specific category | Object |
| `getMainCategoryById(id)` | Get category by ID | Object |
| `getSubcategories(mainCategory)` | Get subs for category | Array |
| `getSubcategoriesById(id)` | Get subs using ID | Array |
| `getIncomeSources()` | Get all income sources | Array |
| `getIncomeSourceByLabel(label)` | Get specific source | Object |
| `getIncomeSourceById(id)` | Get source by ID | Object |
| `getIncomeSubcategories(source)` | Get subs for income | Array |
| `getPaymentMethods()` | Get all payment methods | Array |
| `getCategoryMetadata(label)` | Get full category info | Object |
| `getCategoryMetadataById(id)` | Get info using ID | Object |

## Example: Complete Expense Creation

```typescript
// 1. User selects category from dropdown
const categoryId = 'FOOD'; // User selected "Food & Dining"

// 2. Validate and get metadata
if (!isValidMainCategoryId(categoryId)) {
  // Show error
  return;
}

const metadata = getCategoryMetadataById(categoryId);
// { id: 'FOOD', label: 'Food & Dining', icon: '🍕', color: '#dc2626', ... }

// 3. Display subcategories
const subcategories = getSubcategoriesById(categoryId);
// ['Restaurants', 'Groceries', 'Coffee & Snacks', ...]

// 4. User selects subcategory
const subcategory = 'Restaurants';

// 5. Final validation
if (!isValidSubCategoryById(categoryId, subcategory)) {
  return; // Invalid choice
}

// 6. Create expense
const expense = {
  main_category: metadata.label,
  sub_category: subcategory,
  amount: 500,
  currency: 'INR',
  description: 'Lunch',
  date: new Date(),
  icon: metadata.icon,
  color: metadata.color,
};

// 7. Send to API
await expenseService.create(expense);
```

## TypeScript Types

```typescript
interface CategoryMetadata {
  id: string;
  label: string;
  icon: string;
  color: string;
  description: string;
  subcategories: string[];
}

interface ExpenseCategory {
  id: string;
  label: string;
  icon: string;
  color: string;
  description: string;
  subcategories: string[];
}

interface IncomeCategory {
  id: string;
  label: string;
  icon: string;
  color: string;
  description: string;
  subcategories: string[];
}

interface PaymentMethod {
  id: string;
  label: string;
  icon: string;
  color: string;
}
```

## 12 Expense Categories

1. **FOOD** 🍕 - Food & Dining (#dc2626)
2. **TRANSPORT** 🚗 - Transport (#f59e0b)
3. **SHOPPING** 🛍️ - Shopping (#ec4899)
4. **ENTERTAINMENT** 🎬 - Entertainment (#8b5cf6)
5. **UTILITIES** 💡 - Utilities & Bills (#06b6d4)
6. **HEALTHCARE** ⚕️ - Healthcare (#10b981)
7. **EDUCATION** 📚 - Education (#3b82f6)
8. **HOUSING** 🏠 - Housing (#f97316)
9. **INSURANCE** 🛡️ - Insurance (#6366f1)
10. **PERSONAL** 💇 - Personal Care (#14b8a6)
11. **GIFTS** 🎁 - Gifts & Donations (#ff006e)
12. **OTHER** 📦 - Other (#6b7280)

## 4 Income Sources

1. **SALARY** 💰 - Salary (#059669)
2. **BUSINESS** 💼 - Business (#1f2937)
3. **INVESTMENTS** 📈 - Investments (#7c3aed)
4. **OTHER** ⭐ - Other Income (#d97706)

## 8 Payment Methods

1. **CASH** 💵 (#10b981)
2. **CREDIT_CARD** 💳 (#3b82f6)
3. **DEBIT_CARD** 🏧 (#06b6d4)
4. **UPI** 📱 (#f59e0b)
5. **BANK_TRANSFER** 🏦 (#8b5cf6)
6. **WALLET** 👛 (#ec4899)
7. **CHEQUE** 📄 (#6b7280)
8. **CRYPTOCURRENCY** ₿ (#f59e0b)

## Tips

1. **Always validate** user input using `isValidSubCategory()` before saving
2. **Use metadata** to get icons and colors for UI rendering
3. **Keep IDs consistent** - use same ID throughout the codebase
4. **Handle legacy data** using `mapLegacyCategory()` and `mapLegacyIncomeSource()`
5. **Run migration** before deploying if you have existing data
6. **Test dropdown** flows with all categories and subcategories

## Support & Issues

- Full guide: `CATEGORY_MIGRATION.md`
- Usage examples: `src/examples/CATEGORY_USAGE_EXAMPLES.ts`
- Migration logs: Check output of `npm run migrate`
- Contact: DevTeam if issues persist after migration
