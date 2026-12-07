// Expanded category configuration with subcategories
export const EXPENSE_CATEGORIES = {
  food: {
    label: 'Food & Dining',
    icon: '🍕',
    color: 'from-red-500 to-red-700',
    borderColor: 'border-red-400/50',
    bgColor: 'rgba(220, 38, 38, 0.15)',
    solidColor: '#dc2626',
    solidGradient: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
    subcategories: [
      { id: 'restaurant', label: 'Restaurants' },
      { id: 'groceries', label: 'Groceries' },
      { id: 'produce', label: 'Vegetables & Fruits' },
      { id: 'dairy', label: 'Milk & Dairy' },
      { id: 'staples', label: 'Daily Staples' },
      { id: 'coffee', label: 'Coffee & Snacks' },
      { id: 'delivery', label: 'Food Delivery' },
      { id: 'snacks', label: 'Fast Food' },
      { id: 'bakery', label: 'Bakery' },
      { id: 'meal-prep', label: 'Meal Prep' },
      { id: 'bars', label: 'Bars & Clubs' }
    ]
  },
  transport: {
    label: 'Transport',
    icon: '🚗',
    color: 'from-blue-500 to-blue-700',
    borderColor: 'border-blue-400/50',
    bgColor: 'rgba(37, 99, 235, 0.15)',
    solidColor: '#2563eb',
    solidGradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
    subcategories: [
      { id: 'fuel', label: 'Fuel' },
      { id: 'parking', label: 'Parking' },
      { id: 'taxi', label: 'Taxi/Uber' },
      { id: 'public', label: 'Public Transport' },
      { id: 'maintenance', label: 'Car Maintenance' },
      { id: 'insurance', label: 'Car Insurance' },
      { id: 'flight', label: 'Flight Tickets' },
      { id: 'train', label: 'Train Tickets' },
      { id: 'bus', label: 'Bus Tickets' },
      { id: 'inspection', label: 'Vehicle Inspection' }
    ]
  },
  entertainment: {
    label: 'Entertainment',
    icon: '🎬',
    color: 'from-orange-500 to-orange-700',
    borderColor: 'border-orange-400/50',
    bgColor: 'rgba(249, 115, 22, 0.15)',
    solidColor: '#f97316',
    solidGradient: 'linear-gradient(135deg, #f97316 0%, #c2410c 100%)',
    subcategories: [
      { id: 'movies', label: 'Movies & Theater' },
      { id: 'streaming', label: 'Streaming Services' },
      { id: 'gaming', label: 'Gaming' },
      { id: 'concerts', label: 'Concerts & Live Events' },
      { id: 'music', label: 'Music & Audio' },
      { id: 'hobbies', label: 'Hobbies' },
      { id: 'sports', label: 'Sports Events' },
      { id: 'recreation', label: 'Recreation' },
      { id: 'vacation', label: 'Vacation & Travel' }
    ]
  },
  utilities: {
    label: 'Utilities & Bills',
    icon: '⚡',
    color: 'from-cyan-500 to-cyan-700',
    borderColor: 'border-cyan-400/50',
    bgColor: 'rgba(6, 182, 212, 0.15)',
    solidColor: '#06b6d4',
    solidGradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    subcategories: [
      { id: 'electricity', label: 'Electricity' },
      { id: 'water', label: 'Water' },
      { id: 'internet', label: 'Internet & WiFi' },
      { id: 'gas', label: 'Gas/Heating' },
      { id: 'phone', label: 'Phone Bill' },
      { id: 'subscriptions', label: 'Subscriptions' },
      { id: 'trash', label: 'Trash & Recycling' },
      { id: 'tv', label: 'TV Services' },
      { id: 'cable', label: 'Cable & Broadband' }
    ]
  },
  shopping: {
    label: 'Shopping',
    icon: '🛍️',
    color: 'from-pink-500 to-pink-700',
    borderColor: 'border-pink-400/50',
    bgColor: 'rgba(236, 72, 153, 0.15)',
    solidColor: '#ec4899',
    solidGradient: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
    subcategories: [
      { id: 'clothing', label: 'Clothing & Apparel' },
      { id: 'electronics', label: 'Electronics & Gadgets' },
      { id: 'home', label: 'Home Goods' },
      { id: 'books', label: 'Books & Media' },
      { id: 'furniture', label: 'Furniture' },
      { id: 'sports', label: 'Sports & Outdoors' },
      { id: 'shoes', label: 'Shoes & Accessories' },
      { id: 'personal', label: 'Beauty Products' },
      { id: 'toys', label: 'Toys & Games' }
    ]
  },
  housing: {
    label: 'Housing',
    icon: '🏠',
    color: 'from-amber-500 to-amber-700',
    borderColor: 'border-amber-400/50',
    bgColor: 'rgba(245, 158, 11, 0.15)',
    solidColor: '#f59e0b',
    solidGradient: 'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)',
    subcategories: [
      { id: 'rent', label: 'Rent/Mortgage' },
      { id: 'property-tax', label: 'Property Tax' },
      { id: 'home-repair', label: 'Home Repair & Maintenance' },
      { id: 'utilities-setup', label: 'Utilities Setup' },
      { id: 'furnishing', label: 'Furnishing' },
      { id: 'home-improvement', label: 'Home Improvement' },
      { id: 'cleaning', label: 'Cleaning Supplies' },
      { id: 'pest-control', label: 'Pest Control' }
    ]
  },
  health: {
    label: 'Healthcare',
    icon: '🏥',
    color: 'from-green-500 to-green-700',
    borderColor: 'border-green-400/50',
    bgColor: 'rgba(16, 185, 129, 0.15)',
    solidColor: '#10b981',
    solidGradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    subcategories: [
      { id: 'medical', label: 'Doctor & Medical' },
      { id: 'medicines', label: 'Pharmacy & Medicines' },
      { id: 'gym', label: 'Fitness & Gym' },
      { id: 'dental', label: 'Dental Care' },
      { id: 'vision', label: 'Vision & Glasses' },
      { id: 'wellness', label: 'Wellness & Spa' },
      { id: 'mental-health', label: 'Mental Health' },
      { id: 'lab-tests', label: 'Lab Tests' },
      { id: 'hospital', label: 'Hospital' },
      { id: 'health-insurance', label: 'Health Insurance' }
    ]
  },
  insurance: {
    label: 'Insurance',
    icon: '🛡️',
    color: 'from-indigo-500 to-indigo-700',
    borderColor: 'border-indigo-400/50',
    bgColor: 'rgba(99, 102, 241, 0.15)',
    solidColor: '#6366f1',
    solidGradient: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
    subcategories: [
      { id: 'health-insurance', label: 'Health Insurance' },
      { id: 'auto-insurance', label: 'Auto Insurance' },
      { id: 'home-insurance', label: 'Home Insurance' },
      { id: 'life-insurance', label: 'Life Insurance' },
      { id: 'travel-insurance', label: 'Travel Insurance' },
      { id: 'pet-insurance', label: 'Pet Insurance' },
      { id: 'business-insurance', label: 'Business Insurance' },
      { id: 'disability-insurance', label: 'Disability Insurance' }
    ]
  },
  personal: {
    label: 'Personal Care',
    icon: '💇',
    color: 'from-teal-500 to-teal-700',
    borderColor: 'border-teal-400/50',
    bgColor: 'rgba(20, 184, 166, 0.15)',
    solidColor: '#14b8a6',
    solidGradient: 'linear-gradient(135deg, #14b8a6 0%, #0f766e 100%)',
    subcategories: [
      { id: 'parlour', label: 'Salon / Parlour' },
      { id: 'haircut', label: 'Hair Salon & Cuts' },
      { id: 'spa', label: 'Spa & Massage' },
      { id: 'grooming', label: 'Grooming & Haircare' },
      { id: 'hygiene', label: 'Personal Hygiene' },
      { id: 'makeup', label: 'Makeup & Cosmetics' },
      { id: 'skincare', label: 'Skincare' }
    ]
  },
  education: {
    label: 'Education',
    icon: '📚',
    color: 'from-purple-500 to-purple-700',
    borderColor: 'border-purple-400/50',
    bgColor: 'rgba(139, 92, 246, 0.15)',
    solidColor: '#8b5cf6',
    solidGradient: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    subcategories: [
      { id: 'tuition', label: 'Tuition & School Fees' },
      { id: 'books', label: 'Books & Supplies' },
      { id: 'courses', label: 'Online Courses' },
      { id: 'training', label: 'Training & Workshops' }
    ]
  },
  gifts: {
    label: 'Gifts & Donations',
    icon: '🎁',
    color: 'from-rose-500 to-rose-700',
    borderColor: 'border-rose-400/50',
    bgColor: 'rgba(244, 63, 94, 0.15)',
    solidColor: '#f43f5e',
    solidGradient: 'linear-gradient(135deg, #f43f5e 0%, #be123c 100%)',
    subcategories: [
      { id: 'gifts', label: 'Gifts for Others' },
      { id: 'charity', label: 'Charity & Donations' },
      { id: 'religious', label: 'Religious Donations' },
      { id: 'birthday', label: 'Birthday Celebrations' },
      { id: 'wedding', label: 'Wedding Gifts' },
      { id: 'celebrations', label: 'Celebrations' },
      { id: 'fundraising', label: 'Fundraising' },
      { id: 'community', label: 'Community Support' },
    ],
  },
  other: {
    label: 'Other',
    icon: '📦',
    color: 'from-gray-500 to-gray-700',
    borderColor: 'border-gray-400/50',
    bgColor: 'rgba(107, 114, 128, 0.15)',
    solidColor: '#6b7280',
    solidGradient: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
    subcategories: [
      { id: 'misc', label: 'Miscellaneous' },
      { id: 'pet-food', label: 'Pet Care & Food' },
      { id: 'pet-medical', label: 'Pet Medical' },
      { id: 'bank-fees', label: 'Bank Fees' },
      { id: 'late-fees', label: 'Late Fees & Penalties' },
      { id: 'tips', label: 'Tips & Gratuity' },
      { id: 'uncategorized', label: 'Uncategorized' },
      { id: 'other-expenses', label: 'Other Expenses' },
    ]
  }
}

export const INCOME_SOURCES = {
  salary: {
    label: 'Salary',
    icon: '💼',
    color: 'from-green-500 to-green-700',
    bgColor: 'rgba(34, 197, 94, 0.2)'
  },
  freelance: {
    label: 'Freelance Work',
    icon: '💻',
    color: 'from-blue-500 to-blue-700',
    bgColor: 'rgba(37, 99, 235, 0.2)'
  },
  investment: {
    label: 'Investment Returns',
    icon: '📈',
    color: 'from-purple-500 to-purple-700',
    bgColor: 'rgba(168, 85, 247, 0.2)'
  },
  bonus: {
    label: 'Bonus & Incentives',
    icon: '🎁',
    color: 'from-pink-500 to-pink-700',
    bgColor: 'rgba(236, 72, 153, 0.2)'
  },
  rental: {
    label: 'Rental Income',
    icon: '🏠',
    color: 'from-orange-500 to-orange-700',
    bgColor: 'rgba(249, 115, 22, 0.2)'
  },
  gift: {
    label: 'Gifts & Transfers',
    icon: '🎉',
    color: 'from-cyan-500 to-cyan-700',
    bgColor: 'rgba(6, 182, 212, 0.2)'
  },
  business: {
    label: 'Business Income',
    icon: '🏢',
    color: 'from-indigo-500 to-indigo-700',
    bgColor: 'rgba(99, 102, 241, 0.2)'
  },
  other: {
    label: 'Other Income',
    icon: '💰',
    color: 'from-red-500 to-red-700',
    bgColor: 'rgba(239, 68, 68, 0.2)'
  }
}

export function getCategoryConfig(categoryId: string) {
  return EXPENSE_CATEGORIES[categoryId as keyof typeof EXPENSE_CATEGORIES]
}

export function getIncomeSourceConfig(sourceId: string) {
  return INCOME_SOURCES[sourceId as keyof typeof INCOME_SOURCES]
}

export function getSubcategoryLabel(categoryId: string, subcategoryId: string): string {
  const category = getCategoryConfig(categoryId)
  if (!category) return subcategoryId
  const sub = category.subcategories.find(s => s.id === subcategoryId)
  return sub?.label || subcategoryId
}
