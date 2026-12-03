# Category Structure Migration Guide

This document explains the new category structure for PaisaPilot and how to migrate existing data.

## Overview

The category system has been upgraded to include:
- **12 Expense Categories** with detailed metadata (icons, colors, descriptions)
- **5-10 Subcategories** per expense category
- **4 Income Sources** with structured subcategories
- **8 Payment Methods** with metadata
- **Backward Compatibility** through legacy mapping functions

## New Category Structure

### Expense Categories (12 Main Categories)

| ID | Label | Icon | Color | Subcategories |
|----|-------|------|-------|---|
| FOOD | Food & Dining | 🍕 | #dc2626 | Restaurants, Groceries, Coffee & Snacks, Food Delivery, Bars & Clubs, Fast Food, Bakery, Meal Prep |
| TRANSPORT | Transport | 🚗 | #f59e0b | Fuel, Public Transport, Taxi/Uber, Car Maintenance, Parking, Car Insurance, Flight Tickets, Train Tickets, Bus Tickets, Vehicle Inspection |
| SHOPPING | Shopping | 🛍️ | #ec4899 | Clothing & Apparel, Electronics & Gadgets, Home Goods, Books & Media, Furniture, Sports & Outdoors, Shoes & Accessories, Beauty Products, Toys & Games |
| ENTERTAINMENT | Entertainment | 🎬 | #8b5cf6 | Movies & Theater, Streaming Services, Gaming, Concerts & Live Events, Sports Events, Hobbies, Music & Audio, Recreation, Vacation & Travel |
| UTILITIES | Utilities & Bills | 💡 | #06b6d4 | Electricity, Water, Gas/Heating, Internet & WiFi, Phone Bill, Subscriptions, Trash & Recycling, TV Services, Cable & Broadband |
| HEALTHCARE | Healthcare | ⚕️ | #10b981 | Doctor & Medical, Pharmacy & Medicines, Dental Care, Vision & Glasses, Fitness & Gym, Wellness & Spa, Mental Health, Lab Tests, Hospital, Health Insurance |
| EDUCATION | Education | 📚 | #3b82f6 | Tuition & School Fees, Books & Supplies, Online Courses, Training & Workshops, Coaching Classes, Certifications, Educational Software, Stationery |
| HOUSING | Housing | 🏠 | #f97316 | Rent/Mortgage, Property Tax, Home Repair & Maintenance, Utilities Setup, Furnishing, Home Improvement, Cleaning Supplies, Pest Control |
| INSURANCE | Insurance | 🛡️ | #6366f1 | Health Insurance, Auto Insurance, Home Insurance, Life Insurance, Travel Insurance, Pet Insurance, Business Insurance, Disability Insurance |
| PERSONAL | Personal Care | 💇 | #14b8a6 | Hair Salon & Cuts, Spa & Massage, Grooming & Haircare, Personal Hygiene, Clothing Accessories, Jewelry & Watches, Makeup & Cosmetics, Skincare |
| GIFTS | Gifts & Donations | 🎁 | #ff006e | Gifts for Others, Charity & Donations, Religious Donations, Birthday Celebrations, Wedding Gifts, Celebrations, Fundraising, Community Support |
| OTHER | Other | 📦 | #6b7280 | Miscellaneous, Pet Care & Food, Pet Medical, Bank Fees, Late Fees & Penalties, Tips & Gratuity, Uncategorized, Other Expenses |

### Income Categories (4 Sources)

| ID | Label | Icon | Color | Subcategories |
|----|-------|------|-------|---|
| SALARY | Salary | 💰 | #059669 | Monthly Salary, Hourly Wages, Bonus, Commission, Overtime Pay, Annual Raise |
| BUSINESS | Business | 💼 | #1f2937 | Freelance Income, Business Revenue, Consulting Fees, Service Income, Product Sales, Contract Work, Side Hustle |
| INVESTMENTS | Investments | 📈 | #7c3aed | Stock Dividends, Interest Income, Capital Gains, Mutual Fund Returns, Real Estate Income, Rental Income, Bond Interest |
| OTHER | Other Income | ⭐ | #d97706 | Bonuses, Tax Refunds, Cashback & Rewards, Gift Money, Reimbursement, Incentives, Prize Money, Miscellaneous Income |

### Payment Methods (8 Methods)

| ID | Label | Icon | Color |
|----|-------|------|-------|
| CASH | Cash | 💵 | #10b981 |
| CREDIT_CARD | Credit Card | 💳 | #3b82f6 |
| DEBIT_CARD | Debit Card | 🏧 | #06b6d4 |
| UPI | UPI | 📱 | #f59e0b |
| BANK_TRANSFER | Bank Transfer | 🏦 | #8b5cf6 |
| WALLET | Digital Wallet | 👛 | #ec4899 |
| CHEQUE | Cheque | 📄 | #6b7280 |
| CRYPTOCURRENCY | Cryptocurrency | ₿ | #f59e0b |

## Database Schema Updates

### Expense Model

```typescript
interface IExpense {
  // ... existing fields ...
  category: string;              // Legacy field (kept for backward compatibility)
  main_category: string;         // NEW: "Food & Dining", "Transport", etc.
  sub_category: string;          // NEW: "Restaurants", "Groceries", etc.
  // ... rest of fields ...
}
```

### Income Model

```typescript
interface IIncome {
  // ... existing fields ...
  source: string;                // Legacy field (kept for backward compatibility)
  income_source: string;         // NEW: "Salary", "Business", "Investments", "Other"
  // ... rest of fields ...
}
```

## Running the Migration

### Prerequisites

- Node.js and npm installed
- MongoDB running and accessible
- `.env` file configured with `MONGODB_URI`

### Step 1: Review the Migration (Dry Run)

```bash
cd backend
npm run migrate:dry-run
```

This will:
- Connect to MongoDB
- Analyze all expenses and income records
- Show what changes would be made
- **NOT modify any data**

### Step 2: Run the Migration

```bash
npm run migrate
```

This will:
- Perform the dry run first
- Apply changes to all records
- Validate the results
- Generate a detailed report

### Step 3: Verify Results

The migration script will display:
- Number of records processed
- Number of records migrated
- Number of records skipped
- Number of errors (if any)
- Distribution of records by category

### Rollback (If Needed)

```bash
npm run migrate:rollback
```

**Note**: Rollback is not automatic. If you need to restore from a previous state, restore your database backup.

## Using the Categories in Code

### Import the Constants

```typescript
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  getMainCategories,
  getSubcategories,
  isValidMainCategory,
  isValidSubCategory,
  getIncomeSources,
  isValidIncomeSource,
  getCategoryMetadata,
  mapLegacyCategory,
  mapLegacyIncomeSource,
} from '../constants/categories';
```

### Get Main Categories for Dropdown

```typescript
// Get all expense categories
const categories = getMainCategories();
// Returns: [{ id: 'FOOD', label: 'Food & Dining', icon: '🍕', color: '#dc2626' }, ...]

// Get metadata for a specific category
const foodMetadata = getCategoryMetadata('Food & Dining');
// Returns: { id: 'FOOD', label: 'Food & Dining', icon: '🍕', color: '#dc2626', description: '...', subcategories: [...] }
```

### Get Subcategories

```typescript
// Get subcategories for a main category
const foodSubcategories = getSubcategories('Food & Dining');
// Returns: ['Restaurants', 'Groceries', 'Coffee & Snacks', 'Food Delivery', 'Bars & Clubs', ...]

// Validate subcategory
const isValid = isValidSubCategory('Food & Dining', 'Restaurants'); // true
```

### Work with Income Sources

```typescript
// Get all income sources
const incomeSources = getIncomeSources();

// Get subcategories for income source
const salarySubcategories = getIncomeSubcategories('Salary');
// Returns: ['Monthly Salary', 'Hourly Wages', 'Bonus', 'Commission', 'Overtime Pay', 'Annual Raise']
```

### Legacy Data Mapping

For backward compatibility with old data:

```typescript
// Map old category format to new structure
const mapped = mapLegacyCategory('food');
// Returns: { main_category: 'Food & Dining', sub_category: 'Restaurants' }

// Map old income source format
const mappedIncome = mapLegacyIncomeSource('salary');
// Returns: 'Salary'
```

## Example: Creating an Expense with New Structure

### Frontend (React)

```typescript
// 1. User selects main category
const selectedCategory = 'Food & Dining';

// 2. Get available subcategories
const subcategories = getSubcategories(selectedCategory);

// 3. User selects subcategory
const selectedSubcategory = 'Restaurants';

// 4. Validate before submitting
if (isValidSubCategory(selectedCategory, selectedSubcategory)) {
  // Create expense
  const expense = {
    amount: 500,
    currency: 'INR',
    main_category: selectedCategory,
    sub_category: selectedSubcategory,
    description: 'Lunch at downtown cafe',
    date: new Date(),
  };

  // Send to API
  await expenseService.create(expense);
}
```

### Backend (Express)

```typescript
import { Router } from 'express';
import { isValidSubCategory } from '../constants/categories';

const router = Router();

router.post('/expenses', async (req, res) => {
  const { main_category, sub_category, amount, description } = req.body;

  // Validate category structure
  if (!isValidSubCategory(main_category, sub_category)) {
    return res.status(400).json({ error: 'Invalid category or subcategory' });
  }

  // Create expense with validated categories
  const expense = new Expense({
    main_category,
    sub_category,
    amount,
    description,
    createdBy: req.user._id,
    // ... other fields
  });

  await expense.save();
  res.json(expense);
});
```

## Migration Statistics

The migration provides detailed statistics:

```
========== CATEGORY MIGRATION SUMMARY ==========
Total Expenses Processed: 1,234
Migrated: 1,220
Skipped: 10
Errors: 4

========== INCOME MIGRATION SUMMARY ==========
Total Income Records Processed: 456
Migrated: 450
Skipped: 5
Errors: 1
```

## Troubleshooting

### Issue: Migration fails with connection error

**Solution**: 
- Check if MongoDB is running
- Verify `MONGODB_URI` in `.env` is correct
- Check network connectivity to database

### Issue: Some records are skipped

**Reason**: Records with invalid or unmappable categories
**Solution**: Review the detailed logs to identify specific records and manually update them

### Issue: Validation shows invalid records after migration

**Solution**:
1. Check the validation report to see which records are invalid
2. Update them manually or run the migration again
3. Report the issue if the automatic mapping is not working correctly

## API Endpoints for Categories

You can expose these constants via API endpoints:

```typescript
// GET /api/categories - Get all expense categories
// GET /api/categories/:id - Get specific category with metadata
// GET /api/categories/:id/subcategories - Get subcategories
// GET /api/income-sources - Get all income sources
// GET /api/payment-methods - Get all payment methods
```

## Future Enhancements

- [ ] User-defined custom categories
- [ ] Category budgeting and spending analytics
- [ ] Category icons in UI
- [ ] Category color coding for expenses
- [ ] Recurring expenses by category templates

## Support

For issues or questions about the migration:
1. Check the logs in the `backend/logs/` directory
2. Review the detailed migration report
3. Check the validation results for any anomalies
4. Contact the development team if issues persist
