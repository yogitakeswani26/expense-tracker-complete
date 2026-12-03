/**
 * Category Constants - Usage Examples
 * Shows how to use the new category structure in PaisaPilot
 */

import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  getMainCategories,
  getSubcategories,
  getSubcategoriesById,
  isValidMainCategory,
  isValidSubCategory,
  isValidMainCategoryId,
  isValidSubCategoryById,
  getIncomeSources,
  getIncomeSubcategories,
  isValidIncomeSource,
  isValidIncomeSourceId,
  getPaymentMethods,
  isValidPaymentMethod,
  isValidPaymentMethodId,
  getCategoryMetadata,
  getCategoryMetadataById,
  mapLegacyCategory,
  mapLegacyIncomeSource,
  getAllCategoriesFlat,
  getCategoryIdByLabel,
  getMainCategoryByLabel,
  getMainCategoryById,
  getIncomeSourceByLabel,
  getIncomeSourceById,
} from '../constants/categories';

// ============= EXAMPLE 1: Building a Category Dropdown =============
export function buildExpenseCategoryDropdown() {
  const categories = getMainCategories();

  const html = `
    <select name="category">
      <option value="">Select a category...</option>
      ${categories
        .map(
          cat => `
        <option value="${cat.id}" data-color="${cat.color}">
          ${cat.icon} ${cat.label}
        </option>
      `
        )
        .join('')}
    </select>
  `;

  return html;
  // Output:
  // <option value="FOOD" data-color="#dc2626">🍕 Food & Dining</option>
  // <option value="TRANSPORT" data-color="#f59e0b">🚗 Transport</option>
  // ... etc
}

// ============= EXAMPLE 2: Handling Category Selection with Subcategories =============
export function handleCategorySelection(categoryId: string) {
  // Validate the selected category
  if (!isValidMainCategoryId(categoryId)) {
    console.error('Invalid category selected');
    return null;
  }

  // Get metadata
  const metadata = getCategoryMetadataById(categoryId);
  if (!metadata) return null;

  // Get subcategories
  const subcategories = getSubcategoriesById(categoryId);

  // Create a form with subcategory dropdown
  const form = {
    categoryLabel: metadata.label,
    categoryIcon: metadata.icon,
    categoryColor: metadata.color,
    categoryDescription: metadata.description,
    subcategoriesDropdown: subcategories.map(sub => ({
      label: sub,
      value: sub,
    })),
  };

  return form;
}

// ============= EXAMPLE 3: Validating User Input =============
export function validateExpenseInput(main_category: string, sub_category: string): boolean {
  // Check if main category exists and is valid
  if (!isValidMainCategory(main_category)) {
    console.error(`Invalid main category: ${main_category}`);
    return false;
  }

  // Check if subcategory is valid for this main category
  if (!isValidSubCategory(main_category, sub_category)) {
    console.error(`Invalid subcategory "${sub_category}" for category "${main_category}"`);
    return false;
  }

  return true;
}

// ============= EXAMPLE 4: Creating an Expense Record =============
export function createExpenseRecord(formData: any) {
  const { main_category, sub_category, amount, description, paymentMethod } = formData;

  // Validate categories
  if (!validateExpenseInput(main_category, sub_category)) {
    return { success: false, error: 'Invalid category selection' };
  }

  // Validate payment method
  if (!isValidPaymentMethod(paymentMethod)) {
    return { success: false, error: 'Invalid payment method' };
  }

  // Get category metadata for display
  const categoryMeta = getCategoryMetadata(main_category);

  // Create the expense object
  const expense = {
    main_category,
    sub_category,
    amount,
    description,
    paymentMethod,
    icon: categoryMeta?.icon,
    color: categoryMeta?.color,
    // ... other fields
  };

  return { success: true, expense };
}

// ============= EXAMPLE 5: Building Income Source Dropdown =============
export function buildIncomeSourceDropdown() {
  const sources = getIncomeSources();

  const options = sources.map(source => ({
    id: source.id,
    label: source.label,
    icon: source.icon,
    color: source.color,
  }));

  return options;
}

// ============= EXAMPLE 6: Handling Income Entry =============
export function handleIncomeEntry(incomeSourceLabel: string, subCategory: string, amount: number) {
  // Validate income source
  if (!isValidIncomeSource(incomeSourceLabel)) {
    console.error('Invalid income source');
    return null;
  }

  // Get subcategories for validation
  const validSubcategories = getIncomeSubcategories(incomeSourceLabel);

  if (!validSubcategories.includes(subCategory)) {
    console.error(`Invalid subcategory "${subCategory}" for income source "${incomeSourceLabel}"`);
    return null;
  }

  // Get source metadata
  const sourceMetadata = getIncomeSourceByLabel(incomeSourceLabel);

  const income = {
    income_source: incomeSourceLabel,
    sub_category: subCategory,
    amount,
    icon: sourceMetadata?.icon,
    color: sourceMetadata?.color,
  };

  return income;
}

// ============= EXAMPLE 7: Backward Compatibility - Legacy Data =============
export function migrateLegacyExpense(legacyData: any) {
  // Old data might have just a string category
  const { category, source, amount } = legacyData;

  // Map old category to new structure
  const categoryMapping = mapLegacyCategory(category);

  const modernExpense = {
    main_category: categoryMapping.main_category,
    sub_category: categoryMapping.sub_category,
    amount,
    // ... other fields
  };

  return modernExpense;
}

export function migrateLegacyIncome(legacyData: any) {
  const { source, amount } = legacyData;

  // Map old income source to new structure
  const incomeSource = mapLegacyIncomeSource(source);

  const modernIncome = {
    income_source: incomeSource,
    amount,
    // ... other fields
  };

  return modernIncome;
}

// ============= EXAMPLE 8: Building Category Statistics Dashboard =============
export interface CategoryStats {
  categoryId: string;
  categoryLabel: string;
  icon: string;
  color: string;
  amount: number;
  percentage: number;
  subcategoryBreakdown: Array<{ label: string; amount: number }>;
}

export function buildCategoryStats(expenseData: any[]): CategoryStats[] {
  const stats: { [key: string]: any } = {};
  const totalAmount = expenseData.reduce((sum, exp) => sum + exp.amount, 0);

  // Group by category
  for (const expense of expenseData) {
    const { main_category, sub_category, amount } = expense;

    if (!stats[main_category]) {
      const metadata = getCategoryMetadata(main_category);
      stats[main_category] = {
        categoryId: getCategoryIdByLabel(main_category),
        categoryLabel: main_category,
        icon: metadata?.icon,
        color: metadata?.color,
        amount: 0,
        subcategories: {},
      };
    }

    stats[main_category].amount += amount;
    if (!stats[main_category].subcategories[sub_category]) {
      stats[main_category].subcategories[sub_category] = 0;
    }
    stats[main_category].subcategories[sub_category] += amount;
  }

  // Convert to array and calculate percentages
  const result: CategoryStats[] = Object.values(stats).map((stat: any) => ({
    categoryId: stat.categoryId,
    categoryLabel: stat.categoryLabel,
    icon: stat.icon,
    color: stat.color,
    amount: stat.amount,
    percentage: (stat.amount / totalAmount) * 100,
    subcategoryBreakdown: Object.entries(stat.subcategories).map(([label, amount]: any) => ({
      label,
      amount,
    })),
  }));

  // Sort by amount descending
  return result.sort((a, b) => b.amount - a.amount);
}

// ============= EXAMPLE 9: Building Expense Form Component =============
export interface FormState {
  selectedCategory: string | null;
  selectedSubcategory: string | null;
  selectedPaymentMethod: string | null;
  categoryMetadata: any;
  availableSubcategories: string[];
  paymentMethods: any[];
}

export function initializeExpenseForm(): FormState {
  return {
    selectedCategory: null,
    selectedSubcategory: null,
    selectedPaymentMethod: null,
    categoryMetadata: null,
    availableSubcategories: [],
    paymentMethods: getPaymentMethods(),
  };
}

export function onCategoryChange(formState: FormState, categoryId: string): FormState {
  if (!isValidMainCategoryId(categoryId)) {
    return formState;
  }

  const metadata = getCategoryMetadataById(categoryId);
  const subcategories = getSubcategoriesById(categoryId);

  return {
    ...formState,
    selectedCategory: categoryId,
    selectedSubcategory: null, // Reset subcategory
    categoryMetadata: metadata,
    availableSubcategories: subcategories,
  };
}

export function onSubcategoryChange(formState: FormState, subcategory: string): FormState {
  if (!formState.selectedCategory) {
    return formState;
  }

  if (!isValidSubCategoryById(formState.selectedCategory, subcategory)) {
    return formState;
  }

  return {
    ...formState,
    selectedSubcategory: subcategory,
  };
}

// ============= EXAMPLE 10: Payment Method Formatting =============
export function formatPaymentMethod(methodId: string): string {
  const method = Object.values(PAYMENT_METHODS).find(m => m.id === methodId);
  if (!method) return 'Unknown';

  return `${method.icon} ${method.label}`;
}

export function getPaymentMethodColor(methodId: string): string {
  const method = Object.values(PAYMENT_METHODS).find(m => m.id === methodId);
  return method?.color || '#6b7280';
}

// ============= EXAMPLE 11: Generating Reports by Category =============
export function generateCategoryReport(expenses: any[]) {
  const categories = getAllCategoriesFlat();
  const report: any[] = [];

  for (const category of categories) {
    const categoryExpenses = expenses.filter(e => e.main_category === category.label);

    if (categoryExpenses.length === 0) continue;

    const totalAmount = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
    const subcategoryTotals = categoryExpenses.reduce(
      (acc: any, e) => {
        if (!acc[e.sub_category]) acc[e.sub_category] = 0;
        acc[e.sub_category] += e.amount;
        return acc;
      },
      {}
    );

    const metadata = getCategoryMetadata(category.label);

    report.push({
      category: category.label,
      icon: metadata?.icon,
      color: metadata?.color,
      totalAmount,
      count: categoryExpenses.length,
      averageAmount: totalAmount / categoryExpenses.length,
      subcategoryBreakdown: Object.entries(subcategoryTotals).map(([sub, amount]: any) => ({
        subcategory: sub,
        amount,
      })),
    });
  }

  return report.sort((a, b) => b.totalAmount - a.totalAmount);
}

// ============= EXAMPLE 12: Category Validation Middleware =============
export function validateCategoryMiddleware(req: any, res: any, next: any) {
  const { main_category, sub_category } = req.body;

  if (!main_category || !sub_category) {
    return res.status(400).json({ error: 'Missing category fields' });
  }

  if (!isValidMainCategory(main_category)) {
    return res.status(400).json({ error: `Invalid main category: ${main_category}` });
  }

  if (!isValidSubCategory(main_category, sub_category)) {
    return res.status(400).json({ error: `Invalid subcategory: ${sub_category} for ${main_category}` });
  }

  next();
}

// ============= EXPORT ALL EXAMPLES =============
export const categoryExamples = {
  buildExpenseCategoryDropdown,
  buildIncomeSourceDropdown,
  handleCategorySelection,
  validateExpenseInput,
  createExpenseRecord,
  handleIncomeEntry,
  migrateLegacyExpense,
  migrateLegacyIncome,
  buildCategoryStats,
  initializeExpenseForm,
  onCategoryChange,
  onSubcategoryChange,
  formatPaymentMethod,
  getPaymentMethodColor,
  generateCategoryReport,
  validateCategoryMiddleware,
};
