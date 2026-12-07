/**
 * Comprehensive Category Management for PaisaPilot
 * 12 Expense Categories + 4 Income Sources with Full Metadata
 */

// ============= EXPENSE CATEGORIES =============
export const EXPENSE_CATEGORIES = {
  FOOD: {
    id: 'FOOD',
    label: 'Food & Dining',
    icon: '🍕',
    color: '#dc2626',
    description: 'Restaurants, groceries, food delivery, and dining experiences',
    subcategories: [
      'Restaurants',
      'Groceries',
      'Vegetables & Fruits',
      'Milk & Dairy',
      'Daily Staples',
      'Coffee & Snacks',
      'Food Delivery',
      'Bars & Clubs',
      'Fast Food',
      'Bakery',
      'Meal Prep',
    ],
  },
  TRANSPORT: {
    id: 'TRANSPORT',
    label: 'Transport',
    icon: '🚗',
    color: '#f59e0b',
    description: 'Fuel, public transport, taxi services, and vehicle-related expenses',
    subcategories: [
      'Fuel',
      'Public Transport',
      'Taxi/Uber',
      'Car Maintenance',
      'Parking',
      'Car Insurance',
      'Flight Tickets',
      'Train Tickets',
      'Bus Tickets',
      'Vehicle Inspection',
    ],
  },
  SHOPPING: {
    id: 'SHOPPING',
    label: 'Shopping',
    icon: '🛍️',
    color: '#ec4899',
    description: 'Clothing, electronics, home goods, and retail purchases',
    subcategories: [
      'Clothing & Apparel',
      'Electronics & Gadgets',
      'Home Goods',
      'Books & Media',
      'Furniture',
      'Sports & Outdoors',
      'Shoes & Accessories',
      'Beauty Products',
      'Toys & Games',
    ],
  },
  ENTERTAINMENT: {
    id: 'ENTERTAINMENT',
    label: 'Entertainment',
    icon: '🎬',
    color: '#8b5cf6',
    description: 'Movies, gaming, subscriptions, sports, and leisure activities',
    subcategories: [
      'Movies & Theater',
      'Streaming Services',
      'Gaming',
      'Concerts & Live Events',
      'Sports Events',
      'Hobbies',
      'Music & Audio',
      'Recreation',
      'Vacation & Travel',
    ],
  },
  UTILITIES: {
    id: 'UTILITIES',
    label: 'Utilities & Bills',
    icon: '💡',
    color: '#06b6d4',
    description: 'Electricity, water, gas, internet, phone bills, and subscriptions',
    subcategories: [
      'Electricity',
      'Water',
      'Gas/Heating',
      'Internet & WiFi',
      'Phone Bill',
      'Subscriptions',
      'Trash & Recycling',
      'TV Services',
      'Cable & Broadband',
    ],
  },
  HEALTHCARE: {
    id: 'HEALTHCARE',
    label: 'Healthcare',
    icon: '⚕️',
    color: '#10b981',
    description: 'Medical, pharmacy, dental, vision, and fitness expenses',
    subcategories: [
      'Doctor & Medical',
      'Pharmacy & Medicines',
      'Dental Care',
      'Vision & Glasses',
      'Fitness & Gym',
      'Wellness & Spa',
      'Mental Health',
      'Lab Tests',
      'Hospital',
      'Health Insurance',
    ],
  },
  EDUCATION: {
    id: 'EDUCATION',
    label: 'Education',
    icon: '📚',
    color: '#3b82f6',
    description: 'Tuition, courses, books, training, and educational materials',
    subcategories: [
      'Tuition & School Fees',
      'Books & Supplies',
      'Online Courses',
      'Training & Workshops',
      'Coaching Classes',
      'Certifications',
      'Educational Software',
      'Stationery',
    ],
  },
  HOUSING: {
    id: 'HOUSING',
    label: 'Housing',
    icon: '🏠',
    color: '#f97316',
    description: 'Rent, mortgage, property tax, home repair, and maintenance',
    subcategories: [
      'Rent/Mortgage',
      'Property Tax',
      'Home Repair & Maintenance',
      'Utilities Setup',
      'Furnishing',
      'Home Improvement',
      'Cleaning Supplies',
      'Pest Control',
    ],
  },
  INSURANCE: {
    id: 'INSURANCE',
    label: 'Insurance',
    icon: '🛡️',
    color: '#6366f1',
    description: 'Health, auto, home, life insurance, and other coverage',
    subcategories: [
      'Health Insurance',
      'Auto Insurance',
      'Home Insurance',
      'Life Insurance',
      'Travel Insurance',
      'Pet Insurance',
      'Business Insurance',
      'Disability Insurance',
    ],
  },
  PERSONAL: {
    id: 'PERSONAL',
    label: 'Personal Care',
    icon: '💇',
    color: '#14b8a6',
    description: 'Salon, grooming, personal hygiene, and self-care items',
    subcategories: [
      'Hair Salon & Cuts',
      'Salon / Parlour',
      'Spa & Massage',
      'Grooming & Haircare',
      'Personal Hygiene',
      'Clothing Accessories',
      'Jewelry & Watches',
      'Makeup & Cosmetics',
      'Skincare',
    ],
  },
  GIFTS: {
    id: 'GIFTS',
    label: 'Gifts & Donations',
    icon: '🎁',
    color: '#ff006e',
    description: 'Gifts, charity donations, and celebration expenses',
    subcategories: [
      'Gifts for Others',
      'Charity & Donations',
      'Religious Donations',
      'Birthday Celebrations',
      'Wedding Gifts',
      'Celebrations',
      'Fundraising',
      'Community Support',
    ],
  },
  OTHER: {
    id: 'OTHER',
    label: 'Other',
    icon: '📦',
    color: '#6b7280',
    description: 'Miscellaneous expenses, pet care, and fees',
    subcategories: [
      'Miscellaneous',
      'Pet Care & Food',
      'Pet Medical',
      'Bank Fees',
      'Late Fees & Penalties',
      'Tips & Gratuity',
      'Uncategorized',
      'Other Expenses',
    ],
  },
};

// ============= INCOME CATEGORIES =============
export const INCOME_CATEGORIES = {
  SALARY: {
    id: 'SALARY',
    label: 'Salary',
    icon: '💰',
    color: '#059669',
    description: 'Monthly salary, paycheck, and regular employment income',
    subcategories: [
      'Monthly Salary',
      'Hourly Wages',
      'Bonus',
      'Commission',
      'Overtime Pay',
      'Annual Raise',
    ],
  },
  BUSINESS: {
    id: 'BUSINESS',
    label: 'Business',
    icon: '💼',
    color: '#1f2937',
    description: 'Self-employment, freelance work, and business revenue',
    subcategories: [
      'Freelance Income',
      'Business Revenue',
      'Consulting Fees',
      'Service Income',
      'Product Sales',
      'Contract Work',
      'Side Hustle',
    ],
  },
  INVESTMENTS: {
    id: 'INVESTMENTS',
    label: 'Investments',
    icon: '📈',
    color: '#7c3aed',
    description: 'Dividends, interest, capital gains, and investment returns',
    subcategories: [
      'Stock Dividends',
      'Interest Income',
      'Capital Gains',
      'Mutual Fund Returns',
      'Real Estate Income',
      'Rental Income',
      'Bond Interest',
    ],
  },
  OTHER: {
    id: 'OTHER',
    label: 'Other Income',
    icon: '⭐',
    color: '#d97706',
    description: 'Bonuses, refunds, gifts, and other income sources',
    subcategories: [
      'Bonuses',
      'Tax Refunds',
      'Cashback & Rewards',
      'Gift Money',
      'Reimbursement',
      'Incentives',
      'Prize Money',
      'Miscellaneous Income',
    ],
  },
};

// ============= PAYMENT METHODS =============
export const PAYMENT_METHODS = {
  CASH: {
    id: 'CASH',
    label: 'Cash',
    icon: '💵',
    color: '#10b981',
  },
  CREDIT_CARD: {
    id: 'CREDIT_CARD',
    label: 'Credit Card',
    icon: '💳',
    color: '#3b82f6',
  },
  DEBIT_CARD: {
    id: 'DEBIT_CARD',
    label: 'Debit Card',
    icon: '🏧',
    color: '#06b6d4',
  },
  UPI: {
    id: 'UPI',
    label: 'UPI',
    icon: '📱',
    color: '#f59e0b',
  },
  BANK_TRANSFER: {
    id: 'BANK_TRANSFER',
    label: 'Bank Transfer',
    icon: '🏦',
    color: '#8b5cf6',
  },
  WALLET: {
    id: 'WALLET',
    label: 'Digital Wallet',
    icon: '👛',
    color: '#ec4899',
  },
  CHEQUE: {
    id: 'CHEQUE',
    label: 'Cheque',
    icon: '📄',
    color: '#6b7280',
  },
  CRYPTOCURRENCY: {
    id: 'CRYPTOCURRENCY',
    label: 'Cryptocurrency',
    icon: '₿',
    color: '#f59e0b',
  },
};

// ============= UTILITY FUNCTIONS =============

/** Get all main categories as array */
export const getMainCategories = (): Array<{ id: string; label: string; icon: string; color: string }> => {
  return Object.values(EXPENSE_CATEGORIES).map(cat => ({
    id: cat.id,
    label: cat.label,
    icon: cat.icon,
    color: cat.color,
  }));
};

/** Get main category object by label */
export const getMainCategoryByLabel = (label: string) => {
  return Object.values(EXPENSE_CATEGORIES).find(cat => cat.label === label);
};

/** Get main category object by ID */
export const getMainCategoryById = (id: string) => {
  return EXPENSE_CATEGORIES[id as keyof typeof EXPENSE_CATEGORIES];
};

/** Get subcategories for a main category */
export const getSubcategories = (mainCategory: string): string[] => {
  const category = Object.values(EXPENSE_CATEGORIES).find(cat => cat.label === mainCategory);
  return category?.subcategories || [];
};

/** Get subcategories by category ID */
export const getSubcategoriesById = (categoryId: string): string[] => {
  const category = EXPENSE_CATEGORIES[categoryId as keyof typeof EXPENSE_CATEGORIES];
  return category?.subcategories || [];
};

/** Validate main category */
export const isValidMainCategory = (category: string): boolean => {
  return Object.values(EXPENSE_CATEGORIES).some(cat => cat.label === category);
};

/** Validate main category by ID */
export const isValidMainCategoryId = (id: string): boolean => {
  return id in EXPENSE_CATEGORIES;
};

/** Validate sub category */
export const isValidSubCategory = (mainCategory: string, subCategory: string): boolean => {
  return getSubcategories(mainCategory).includes(subCategory);
};

/** Validate sub category by ID */
export const isValidSubCategoryById = (categoryId: string, subCategory: string): boolean => {
  return getSubcategoriesById(categoryId).includes(subCategory);
};

/** Get all income sources */
export const getIncomeSources = (): Array<{ id: string; label: string; icon: string; color: string }> => {
  return Object.values(INCOME_CATEGORIES).map(income => ({
    id: income.id,
    label: income.label,
    icon: income.icon,
    color: income.color,
  }));
};

/** Get income source by label */
export const getIncomeSourceByLabel = (label: string) => {
  return Object.values(INCOME_CATEGORIES).find(income => income.label === label);
};

/** Get income source by ID */
export const getIncomeSourceById = (id: string) => {
  return INCOME_CATEGORIES[id as keyof typeof INCOME_CATEGORIES];
};

/** Get income subcategories */
export const getIncomeSubcategories = (incomeSource: string): string[] => {
  const source = Object.values(INCOME_CATEGORIES).find(income => income.label === incomeSource);
  return source?.subcategories || [];
};

/** Validate income source */
export const isValidIncomeSource = (source: string): boolean => {
  return Object.values(INCOME_CATEGORIES).some(income => income.label === source);
};

/** Validate income source by ID */
export const isValidIncomeSourceId = (id: string): boolean => {
  return id in INCOME_CATEGORIES;
};

/** Get all payment methods */
export const getPaymentMethods = (): Array<{ id: string; label: string; icon: string; color: string }> => {
  return Object.values(PAYMENT_METHODS).map(method => ({
    id: method.id,
    label: method.label,
    icon: method.icon,
    color: method.color,
  }));
};

/** Validate payment method */
export const isValidPaymentMethod = (method: string): boolean => {
  return Object.values(PAYMENT_METHODS).some(pm => pm.label === method);
};

/** Validate payment method by ID */
export const isValidPaymentMethodId = (id: string): boolean => {
  return id in PAYMENT_METHODS;
};

/** Map legacy category to new structure (backward compatibility) */
export const mapLegacyCategory = (legacyCategory: string): { main_category: string; sub_category: string } => {
  const legacy = legacyCategory.toLowerCase().trim();

  // Food & Dining
  if (['food', 'restaurant', 'grocery', 'groceries', 'coffee', 'lunch', 'dinner', 'eating'].includes(legacy)) {
    return { main_category: 'Food & Dining', sub_category: 'Restaurants' };
  }
  // Transport
  if (['transport', 'fuel', 'taxi', 'uber', 'bus', 'train', 'parking', 'vehicle', 'car'].includes(legacy)) {
    return { main_category: 'Transport', sub_category: 'Taxi/Uber' };
  }
  // Shopping
  if (['shopping', 'clothes', 'clothing', 'retail', 'electronics', 'shop', 'store'].includes(legacy)) {
    return { main_category: 'Shopping', sub_category: 'Other Retail' };
  }
  // Entertainment
  if (['entertainment', 'movie', 'movies', 'games', 'gaming', 'sports', 'event'].includes(legacy)) {
    return { main_category: 'Entertainment', sub_category: 'Movies & Theater' };
  }
  // Utilities
  if (['bills', 'utilities', 'electricity', 'water', 'gas', 'internet', 'phone', 'utility'].includes(legacy)) {
    return { main_category: 'Utilities & Bills', sub_category: 'Electricity' };
  }
  // Healthcare
  if (['healthcare', 'medical', 'doctor', 'pharmacy', 'health', 'hospital'].includes(legacy)) {
    return { main_category: 'Healthcare', sub_category: 'Doctor & Medical' };
  }
  // Education
  if (['education', 'school', 'course', 'book', 'books', 'study', 'tuition'].includes(legacy)) {
    return { main_category: 'Education', sub_category: 'Books & Supplies' };
  }
  // Housing
  if (['housing', 'rent', 'mortgage', 'home', 'house', 'property'].includes(legacy)) {
    return { main_category: 'Housing', sub_category: 'Rent/Mortgage' };
  }
  // Insurance
  if (['insurance'].includes(legacy)) {
    return { main_category: 'Insurance', sub_category: 'Health Insurance' };
  }
  // Personal Care
  if (['personal', 'salon', 'parlour', 'spa', 'grooming', 'hair', 'beauty'].includes(legacy)) {
    return {
      main_category: 'Personal Care',
      sub_category: legacy === 'parlour' ? 'Salon / Parlour' : 'Hair Salon & Cuts',
    };
  }
  // Gifts
  if (['gifts', 'gift', 'charity', 'donation', 'donate', 'celebration'].includes(legacy)) {
    return { main_category: 'Gifts & Donations', sub_category: 'Gifts for Others' };
  }
  // Default to Other
  return { main_category: 'Other', sub_category: 'Miscellaneous' };
};

/** Map legacy income source to new structure */
export const mapLegacyIncomeSource = (legacySource: string): string => {
  const legacy = legacySource.toLowerCase().trim();

  if (['salary', 'wage', 'paycheck', 'employment', 'income'].includes(legacy)) {
    return 'Salary';
  }
  if (['business', 'self-employed', 'freelance', 'self employed'].includes(legacy)) {
    return 'Business';
  }
  if (['investment', 'dividend', 'interest', 'returns', 'stocks', 'bonds'].includes(legacy)) {
    return 'Investments';
  }
  return 'Other Income';
};

/** Get category metadata for UI */
export interface CategoryMetadata {
  id: string;
  label: string;
  icon: string;
  color: string;
  description: string;
  subcategories: string[];
}

export const getCategoryMetadata = (mainCategory: string): CategoryMetadata | null => {
  const category = Object.values(EXPENSE_CATEGORIES).find(cat => cat.label === mainCategory);
  if (!category) return null;

  return {
    id: category.id,
    label: category.label,
    icon: category.icon,
    color: category.color,
    description: category.description,
    subcategories: category.subcategories,
  };
};

export const getCategoryMetadataById = (id: string): CategoryMetadata | null => {
  const category = EXPENSE_CATEGORIES[id as keyof typeof EXPENSE_CATEGORIES];
  if (!category) return null;

  return {
    id: category.id,
    label: category.label,
    icon: category.icon,
    color: category.color,
    description: category.description,
    subcategories: category.subcategories,
  };
};

/** Get all categories as flat list for forms/dropdowns */
export const getAllCategoriesFlat = (): Array<{ label: string; subcategories: string[] }> => {
  return Object.values(EXPENSE_CATEGORIES).map(cat => ({
    label: cat.label,
    subcategories: cat.subcategories,
  }));
};

/** Export category ID by label */
export const getCategoryIdByLabel = (label: string): string | null => {
  const category = Object.entries(EXPENSE_CATEGORIES).find(([_, cat]) => cat.label === label);
  return category ? category[0] : null;
};
