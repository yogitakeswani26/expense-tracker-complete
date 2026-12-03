import mongoose, { Schema, Document } from 'mongoose';
import Decimal from 'decimal.js';

// 1. USER MODEL
export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  avatar?: string;
  // Profile Fields
  age?: number;
  phone?: string;
  occupation?: string;
  monthlyIncome?: number;
  address?: string;
  city?: string;
  country?: string;
  profileComplete: boolean;
  preferences: {
    currency: string;
    language: string;
    theme: 'light' | 'dark';
    twoFactorEnabled: boolean;
    emailNotifications: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, required: true, minlength: 8 },
    name: { type: String, required: true },
    avatar: String,
    // Profile Fields
    age: { type: Number, min: 13, max: 120 },
    phone: { type: String },
    occupation: String,
    monthlyIncome: { type: Number },
    address: String,
    city: String,
    country: String,
    profileComplete: { type: Boolean, default: false },
    preferences: {
      currency: { type: String, default: 'INR' },
      language: { type: String, default: 'en' },
      theme: { type: String, enum: ['light', 'dark'], default: 'dark' },
      twoFactorEnabled: { type: Boolean, default: false },
      emailNotifications: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);

// 2. FAMILY MODEL
export interface IFamily extends Document {
  name: string;
  owner: mongoose.Types.ObjectId;
  members: Array<{
    userId: mongoose.Types.ObjectId;
    role: 'owner' | 'member' | 'viewer';
    joinedAt: Date;
    nickname?: string;
  }>;
  currency: string;
  budget?: Decimal;
  color: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const familySchema = new Schema<IFamily>(
  {
    name: { type: String, required: true, index: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        role: { type: String, enum: ['owner', 'member', 'viewer'], default: 'member' },
        joinedAt: { type: Date, default: Date.now },
        nickname: String,
      },
    ],
    currency: { type: String, default: 'INR' },
    budget: Schema.Types.Decimal128,
    color: { type: String, default: '#0d9488' },
    image: String,
  },
  { timestamps: true }
);

familySchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.budget) ret.budget = typeof ret.budget === 'object' && ret.budget.toString ? parseFloat(ret.budget.toString()) : Number(ret.budget)
    return ret
  }
});

export const Family = mongoose.model<IFamily>('Family', familySchema);

// 3. EXPENSE MODEL (CORE)
export interface IExpense extends Document {
  familyId?: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  amount: Decimal;
  currency: string;
  category: string;
  description: string;
  date: Date;
  splits: Array<{
    userId: mongoose.Types.ObjectId;
    amount: Decimal;
    percentage: number;
    settled: boolean;
  }>;
  receipt?: string;
  notes?: string;
  tags: string[];
  isRecurring: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
  linkedExpenseId?: mongoose.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  idempotencyKey: string;
  attachments: Array<{ name: string; url: string; type: string }>;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    familyId: { type: Schema.Types.ObjectId, ref: 'Family', index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Schema.Types.Decimal128, required: true },
    currency: { type: String, default: 'INR' },
    category: { type: String, required: true, index: true },
    description: { type: String, required: true },
    date: { type: Date, required: true, index: true },
    splits: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        amount: { type: Schema.Types.Decimal128, required: true },
        percentage: Number,
        settled: { type: Boolean, default: false },
      },
    ],
    receipt: String,
    notes: String,
    tags: [String],
    isRecurring: { type: Boolean, default: false },
    recurringPattern: {
      type: String,
      enum: ['daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly'],
    },
    linkedExpenseId: Schema.Types.ObjectId,
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    idempotencyKey: { type: String, unique: true, sparse: true },
    attachments: [{ name: String, url: String, type: String }],
  },
  { timestamps: true }
);

expenseSchema.index({ familyId: 1, date: -1 });
expenseSchema.index({ familyId: 1, category: 1 });

// Convert Decimal128 to number on JSON serialization
expenseSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.amount) ret.amount = typeof ret.amount === 'object' && ret.amount.toString ? parseFloat(ret.amount.toString()) : Number(ret.amount)
    if (ret.splits && Array.isArray(ret.splits)) {
      ret.splits = ret.splits.map((split: any) => ({
        ...split,
        amount: typeof split.amount === 'object' && split.amount.toString ? parseFloat(split.amount.toString()) : Number(split.amount)
      }))
    }
    return ret
  }
});

export const Expense = mongoose.model<IExpense>('Expense', expenseSchema);

// 4. SETTLEMENT MODEL
export interface ISettlement extends Document {
  familyId: mongoose.Types.ObjectId;
  fromUser: mongoose.Types.ObjectId;
  toUser: mongoose.Types.ObjectId;
  amount: Decimal;
  status: 'pending' | 'settled' | 'rejected';
  relatedExpenses: mongoose.Types.ObjectId[];
  settledAt?: Date;
  settledBy?: mongoose.Types.ObjectId;
  method?: 'cash' | 'upi' | 'bank' | 'other';
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const settlementSchema = new Schema<ISettlement>(
  {
    familyId: { type: Schema.Types.ObjectId, ref: 'Family', required: true, index: true },
    fromUser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    toUser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Schema.Types.Decimal128, required: true },
    status: { type: String, enum: ['pending', 'settled', 'rejected'], default: 'pending', index: true },
    relatedExpenses: [{ type: Schema.Types.ObjectId, ref: 'Expense' }],
    settledAt: Date,
    settledBy: Schema.Types.ObjectId,
    method: { type: String, enum: ['cash', 'upi', 'bank', 'other'] },
    note: String,
  },
  { timestamps: true }
);

settlementSchema.index({ familyId: 1, fromUser: 1, toUser: 1 });

settlementSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.amount) ret.amount = typeof ret.amount === 'object' && ret.amount.toString ? parseFloat(ret.amount.toString()) : Number(ret.amount)
    return ret
  }
});

export const Settlement = mongoose.model<ISettlement>('Settlement', settlementSchema);

// 5. BUDGET MODEL
export interface IBudget extends Document {
  familyId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  category: string;
  limit: Decimal;
  period: 'weekly' | 'monthly' | 'yearly';
  alertThreshold: number;
  isActive: boolean;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

const budgetSchema = new Schema<IBudget>(
  {
    familyId: { type: Schema.Types.ObjectId, ref: 'Family', required: true },
    userId: Schema.Types.ObjectId,
    category: { type: String, required: true },
    limit: { type: Schema.Types.Decimal128, required: true },
    period: { type: String, enum: ['weekly', 'monthly', 'yearly'], default: 'monthly' },
    alertThreshold: { type: Number, default: 80 },
    isActive: { type: Boolean, default: true },
    color: { type: String, default: '#0d9488' },
  },
  { timestamps: true }
);

budgetSchema.index({ familyId: 1, category: 1 });

budgetSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.limit) ret.limit = typeof ret.limit === 'object' && ret.limit.toString ? parseFloat(ret.limit.toString()) : Number(ret.limit)
    return ret
  }
});

export const Budget = mongoose.model<IBudget>('Budget', budgetSchema);

// 6. NOTIFICATION MODEL
export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  familyId?: mongoose.Types.ObjectId;
  type: 'budget_alert' | 'bill_reminder' | 'settlement' | 'expense_added' | 'member_joined' | 'split_you' | 'split_them';
  title: string;
  message: string;
  data: Record<string, any>;
  read: boolean;
  actionUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    familyId: Schema.Types.ObjectId,
    type: {
      type: String,
      enum: ['budget_alert', 'bill_reminder', 'settlement', 'expense_added', 'member_joined', 'split_you', 'split_them'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    data: Schema.Types.Mixed,
    read: { type: Boolean, default: false, index: true },
    actionUrl: String,
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);

// 7. AUDIT LOG MODEL
export interface IAuditLog extends Document {
  userId: mongoose.Types.ObjectId;
  familyId: mongoose.Types.ObjectId;
  action: string;
  entity: string;
  entityId: string;
  changes: Record<string, any>;
  ipAddress?: string;
  createdAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    familyId: { type: Schema.Types.ObjectId, ref: 'Family', required: true },
    action: { type: String, required: true },
    entity: { type: String, required: true },
    entityId: { type: String, required: true },
    changes: Schema.Types.Mixed,
    ipAddress: String,
  },
  { timestamps: true }
);

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', auditLogSchema);

// 8. RECURRING TEMPLATE MODEL
export interface IRecurringTemplate extends Document {
  familyId: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  name: string;
  description: string;
  amount: Decimal;
  category: string;
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
  splits: Array<{ userId: mongoose.Types.ObjectId; percentage: number }>;
  isActive: boolean;
  nextDate: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const recurringTemplateSchema = new Schema<IRecurringTemplate>(
  {
    familyId: { type: Schema.Types.ObjectId, ref: 'Family', required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    description: String,
    amount: { type: Schema.Types.Decimal128, required: true },
    category: { type: String, required: true },
    frequency: { type: String, enum: ['daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly'] },
    splits: [{ userId: Schema.Types.ObjectId, percentage: Number }],
    isActive: { type: Boolean, default: true },
    nextDate: Date,
    endDate: Date,
  },
  { timestamps: true }
);

recurringTemplateSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.amount) ret.amount = typeof ret.amount === 'object' && ret.amount.toString ? parseFloat(ret.amount.toString()) : Number(ret.amount)
    return ret
  }
});

export const RecurringTemplate = mongoose.model<IRecurringTemplate>('RecurringTemplate', recurringTemplateSchema);

// 9. SAVINGS GOAL MODEL
export interface ISavingsGoal extends Document {
  familyId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: Date;
  category: string;
  priority: 'low' | 'medium' | 'high';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const savingsGoalSchema = new Schema<ISavingsGoal>(
  {
    familyId: { type: Schema.Types.ObjectId, ref: 'Family', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    targetAmount: { type: Number, required: true },
    currentAmount: { type: Number, default: 0 },
    targetDate: Date,
    category: String,
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SavingsGoal = mongoose.model<ISavingsGoal>('SavingsGoal', savingsGoalSchema);

// 10. SPLIT HISTORY MODEL
export interface ISplitHistory extends Document {
  expenseId: mongoose.Types.ObjectId;
  fromUser: mongoose.Types.ObjectId;
  toUser: mongoose.Types.ObjectId;
  amount: Decimal;
  status: 'pending' | 'settled';
  settledAt?: Date;
  method?: string;
  note?: string;
  createdAt: Date;
}

const splitHistorySchema = new Schema<ISplitHistory>(
  {
    expenseId: { type: Schema.Types.ObjectId, ref: 'Expense', required: true },
    fromUser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    toUser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Schema.Types.Decimal128, required: true },
    status: { type: String, enum: ['pending', 'settled'], default: 'pending' },
    settledAt: Date,
    method: String,
    note: String,
  },
  { timestamps: true }
);

splitHistorySchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.amount) ret.amount = typeof ret.amount === 'object' && ret.amount.toString ? parseFloat(ret.amount.toString()) : Number(ret.amount)
    return ret
  }
});

export const SplitHistory = mongoose.model<ISplitHistory>('SplitHistory', splitHistorySchema);

// 11. INCOME MODEL
export interface IIncome extends Document {
  userId: mongoose.Types.ObjectId;
  amount: Decimal;
  currency: string;
  source: string;
  date: Date;
  notes?: string;
  isRecurring: boolean;
  recurringPattern?: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
  createdAt: Date;
  updatedAt: Date;
}

const incomeSchema = new Schema<IIncome>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Schema.Types.Decimal128, required: true },
    currency: { type: String, default: 'INR' },
    source: { type: String, required: true, index: true },
    date: { type: Date, required: true, index: true },
    notes: String,
    isRecurring: { type: Boolean, default: false },
    recurringPattern: {
      type: String,
      enum: ['weekly', 'biweekly', 'monthly', 'quarterly', 'yearly'],
    },
  },
  { timestamps: true }
);

incomeSchema.index({ userId: 1, date: -1 });

incomeSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.amount) ret.amount = typeof ret.amount === 'object' && ret.amount.toString ? parseFloat(ret.amount.toString()) : Number(ret.amount)
    return ret
  }
});

export const Income = mongoose.model<IIncome>('Income', incomeSchema);

// 12. ANALYTICS SNAPSHOT MODEL
export interface IAnalyticsSnapshot extends Document {
  userId: mongoose.Types.ObjectId;
  month: string;
  totalIncome: number;
  totalExpense: number;
  byCategory: Record<string, number>;
  savings: number;
  createdAt: Date;
}

const analyticsSnapshotSchema = new Schema<IAnalyticsSnapshot>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: String, required: true, index: true },
    totalIncome: { type: Number, default: 0 },
    totalExpense: { type: Number, default: 0 },
    byCategory: Schema.Types.Mixed,
    savings: { type: Number, default: 0 },
  },
  { timestamps: true }
);

analyticsSnapshotSchema.index({ userId: 1, month: 1 });

export const AnalyticsSnapshot = mongoose.model<IAnalyticsSnapshot>('AnalyticsSnapshot', analyticsSnapshotSchema);

// 13. SUBSCRIPTION MODEL
export interface ISubscription extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  amount: Decimal;
  currency: string;
  category: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate?: Date;
  isActive: boolean;
  nextBillingDate: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    amount: { type: Schema.Types.Decimal128, required: true },
    currency: { type: String, default: 'INR' },
    category: { type: String, required: true },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly'], default: 'monthly' },
    startDate: { type: Date, required: true },
    endDate: Date,
    isActive: { type: Boolean, default: true },
    nextBillingDate: { type: Date, required: true },
    notes: String,
  },
  { timestamps: true }
);

subscriptionSchema.index({ userId: 1, isActive: 1 });

subscriptionSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.amount) ret.amount = typeof ret.amount === 'object' && ret.amount.toString ? parseFloat(ret.amount.toString()) : Number(ret.amount)
    return ret
  }
});

export const Subscription = mongoose.model<ISubscription>('Subscription', subscriptionSchema);

// 14. GOALS MODEL (Updated)
export interface IGoalModel extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: Date;
  category: string;
  priority: 'low' | 'medium' | 'high';
  isActive: boolean;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

// 15. CHALLENGE MODEL
export interface IChallenge extends Document {
  userId: mongoose.Types.ObjectId;
  type: 'no-spend' | 'savings' | 'budget-discipline';
  duration: number;
  daysCompleted: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  targetAmount?: Decimal;
  amountAchieved?: Decimal;
  createdAt: Date;
}

const challengeSchema = new Schema<IChallenge>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['no-spend', 'savings', 'budget-discipline'], required: true },
    duration: { type: Number, required: true },
    daysCompleted: { type: Number, default: 0 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    targetAmount: Number,
    amountAchieved: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Challenge = mongoose.model<IChallenge>('Challenge', challengeSchema);

// 16. MOOD ENTRY MODEL
export interface IMoodEntry extends Document {
  userId: mongoose.Types.ObjectId;
  mood: 'happy' | 'calm' | 'stressed' | 'bored';
  amount: Decimal;
  category: string;
  note?: string;
  date: Date;
  createdAt: Date;
}

const moodEntrySchema = new Schema<IMoodEntry>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mood: { type: String, enum: ['happy', 'calm', 'stressed', 'bored'], required: true },
    amount: { type: Schema.Types.Decimal128, required: true },
    category: { type: String, required: true },
    note: String,
    date: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const MoodEntry = mongoose.model<IMoodEntry>('MoodEntry', moodEntrySchema);

// 17. REGRET TRACKER MODEL
export interface IRegretEntry extends Document {
  userId: mongoose.Types.ObjectId;
  expenseId: mongoose.Types.ObjectId;
  amount: Decimal;
  category: string;
  description: string;
  regretLevel: number;
  date: Date;
  createdAt: Date;
}

const regretSchema = new Schema<IRegretEntry>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expenseId: { type: Schema.Types.ObjectId, ref: 'Expense' },
    amount: { type: Schema.Types.Decimal128, required: true },
    category: String,
    description: String,
    regretLevel: { type: Number, min: 1, max: 5, required: true },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const RegretEntry = mongoose.model<IRegretEntry>('RegretEntry', regretSchema);

// 18. MONEY DIARY MODEL
export interface IMoneyDiary extends Document {
  userId: mongoose.Types.ObjectId;
  date: Date;
  title: string;
  content: string;
  mood?: string;
  amount?: Decimal;
  createdAt: Date;
  updatedAt: Date;
}

const moneyDiarySchema = new Schema<IMoneyDiary>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, default: Date.now, index: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    mood: String,
    amount: Schema.Types.Decimal128,
  },
  { timestamps: true }
);

export const MoneyDiary = mongoose.model<IMoneyDiary>('MoneyDiary', moneyDiarySchema);

// 19. NO-BUY LIST MODEL
export interface INoBuyItem extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  price: Decimal;
  category: string;
  priority: 'low' | 'medium' | 'high';
  reason?: string;
  daysAvoided: number;
  addedDate: Date;
  createdAt: Date;
}

const noBuySchema = new Schema<INoBuyItem>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    price: { type: Schema.Types.Decimal128, required: true },
    category: String,
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    reason: String,
    daysAvoided: { type: Number, default: 0 },
    addedDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const NoBuyItem = mongoose.model<INoBuyItem>('NoBuyItem', noBuySchema);

// 20. FINANCIAL HEALTH SCORE MODEL
export interface IHealthScore extends Document {
  userId: mongoose.Types.ObjectId;
  score: number;
  savingRate: number;
  budgetDiscipline: number;
  spendingBehaviour: number;
  debtStatus: number;
  month: string;
  createdAt: Date;
}

const healthScoreSchema = new Schema<IHealthScore>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    score: { type: Number, min: 0, max: 100, required: true },
    savingRate: { type: Number, min: 0, max: 100 },
    budgetDiscipline: { type: Number, min: 0, max: 100 },
    spendingBehaviour: { type: Number, min: 0, max: 100 },
    debtStatus: { type: Number, min: 0, max: 100 },
    month: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

healthScoreSchema.index({ userId: 1, month: 1 });
export const HealthScore = mongoose.model<IHealthScore>('HealthScore', healthScoreSchema);
