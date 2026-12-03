/**
 * Category Migration Utility
 * Migrates existing expenses and income records to new category structure
 */

import mongoose from 'mongoose';
import { Expense, Income } from '../models';
import {
  mapLegacyCategory,
  mapLegacyIncomeSource,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '../constants/categories';

interface MigrationStats {
  totalExpensesProcessed: number;
  expensesMigrated: number;
  expensesSkipped: number;
  expensesErrors: number;
  totalIncomeProcessed: number;
  incomeMigrated: number;
  incomeSkipped: number;
  incomeErrors: number;
  details: string[];
}

/**
 * Migrate expense records from legacy category to new structure
 */
export async function migrateExpenseCategories(dryRun = true): Promise<MigrationStats> {
  const stats: MigrationStats = {
    totalExpensesProcessed: 0,
    expensesMigrated: 0,
    expensesSkipped: 0,
    expensesErrors: 0,
    totalIncomeProcessed: 0,
    incomeMigrated: 0,
    incomeSkipped: 0,
    incomeErrors: 0,
    details: [],
  };

  try {
    // Find all expenses that don't have main_category or sub_category
    const expensesNeedingMigration = await Expense.find({
      $or: [{ main_category: { $exists: false } }, { main_category: null }, { main_category: '' }],
    });

    console.log(`Found ${expensesNeedingMigration.length} expenses needing migration`);
    stats.details.push(`Found ${expensesNeedingMigration.length} expenses needing migration`);

    for (const expense of expensesNeedingMigration) {
      stats.totalExpensesProcessed++;

      try {
        // Map legacy category
        const legacyCategory = expense.category || '';
        const mapped = mapLegacyCategory(legacyCategory);

        if (dryRun) {
          console.log(`[DRY RUN] Expense ${expense._id}: "${legacyCategory}" -> "${mapped.main_category}" / "${mapped.sub_category}"`);
          stats.details.push(
            `Expense ${expense._id}: "${legacyCategory}" -> "${mapped.main_category}" / "${mapped.sub_category}"`
          );
          stats.expensesMigrated++;
        } else {
          // Update expense
          expense.main_category = mapped.main_category;
          expense.sub_category = mapped.sub_category;
          await expense.save();

          console.log(`Migrated expense ${expense._id}: "${legacyCategory}" -> "${mapped.main_category}"`);
          stats.details.push(
            `Migrated expense ${expense._id}: "${legacyCategory}" -> "${mapped.main_category}"`
          );
          stats.expensesMigrated++;
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error(`Error migrating expense ${expense._id}:`, errorMsg);
        stats.details.push(`ERROR - Expense ${expense._id}: ${errorMsg}`);
        stats.expensesErrors++;
      }
    }

    // Also find expenses that have main_category but missing subcategory
    const expensesWithoutSubcategory = await Expense.find({
      main_category: { $exists: true, $not: { $in: [null, ''] } },
      $or: [{ sub_category: { $exists: false } }, { sub_category: null }, { sub_category: '' }],
    });

    console.log(`\nFound ${expensesWithoutSubcategory.length} expenses with missing subcategories`);
    stats.details.push(`Found ${expensesWithoutSubcategory.length} expenses with missing subcategories`);

    for (const expense of expensesWithoutSubcategory) {
      stats.totalExpensesProcessed++;

      try {
        // Try to infer from main_category
        const categoryObj = Object.values(EXPENSE_CATEGORIES).find(cat => cat.label === expense.main_category);

        if (categoryObj && categoryObj.subcategories.length > 0) {
          const defaultSubcategory = categoryObj.subcategories[0];

          if (dryRun) {
            console.log(
              `[DRY RUN] Expense ${expense._id}: Setting subcategory "${defaultSubcategory}" for "${expense.main_category}"`
            );
            stats.details.push(
              `Expense ${expense._id}: Setting subcategory "${defaultSubcategory}" for "${expense.main_category}"`
            );
            stats.expensesMigrated++;
          } else {
            expense.sub_category = defaultSubcategory;
            await expense.save();

            console.log(
              `Migrated expense ${expense._id}: Set subcategory "${defaultSubcategory}" for "${expense.main_category}"`
            );
            stats.details.push(
              `Migrated expense ${expense._id}: Set subcategory "${defaultSubcategory}" for "${expense.main_category}"`
            );
            stats.expensesMigrated++;
          }
        } else {
          stats.expensesSkipped++;
          stats.details.push(`Skipped expense ${expense._id}: Invalid or unknown category`);
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error(`Error updating expense ${expense._id}:`, errorMsg);
        stats.details.push(`ERROR - Expense ${expense._id}: ${errorMsg}`);
        stats.expensesErrors++;
      }
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('Fatal error during expense migration:', errorMsg);
    stats.details.push(`FATAL ERROR: ${errorMsg}`);
  }

  return stats;
}

/**
 * Migrate income records from legacy source to new structure
 */
export async function migrateIncomeCategories(dryRun = true): Promise<MigrationStats> {
  const stats: MigrationStats = {
    totalExpensesProcessed: 0,
    expensesMigrated: 0,
    expensesSkipped: 0,
    expensesErrors: 0,
    totalIncomeProcessed: 0,
    incomeMigrated: 0,
    incomeSkipped: 0,
    incomeErrors: 0,
    details: [],
  };

  try {
    // Find all income records that don't have income_source
    const incomeNeedingMigration = await Income.find({
      $or: [{ income_source: { $exists: false } }, { income_source: null }, { income_source: '' }],
    });

    console.log(`Found ${incomeNeedingMigration.length} income records needing migration`);
    stats.details.push(`Found ${incomeNeedingMigration.length} income records needing migration`);

    for (const income of incomeNeedingMigration) {
      stats.totalIncomeProcessed++;

      try {
        // Map legacy source
        const legacySource = income.source || '';
        const mapped = mapLegacyIncomeSource(legacySource);

        if (dryRun) {
          console.log(`[DRY RUN] Income ${income._id}: "${legacySource}" -> "${mapped}"`);
          stats.details.push(`Income ${income._id}: "${legacySource}" -> "${mapped}"`);
          stats.incomeMigrated++;
        } else {
          // Update income
          income.income_source = mapped as 'Salary' | 'Business' | 'Investments' | 'Other';
          await income.save();

          console.log(`Migrated income ${income._id}: "${legacySource}" -> "${mapped}"`);
          stats.details.push(`Migrated income ${income._id}: "${legacySource}" -> "${mapped}"`);
          stats.incomeMigrated++;
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error(`Error migrating income ${income._id}:`, errorMsg);
        stats.details.push(`ERROR - Income ${income._id}: ${errorMsg}`);
        stats.incomeErrors++;
      }
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('Fatal error during income migration:', errorMsg);
    stats.details.push(`FATAL ERROR: ${errorMsg}`);
  }

  return stats;
}

/**
 * Run both migrations
 */
export async function runCategoryMigrations(dryRun = true) {
  console.log(`\n========== CATEGORY MIGRATION ${dryRun ? '[DRY RUN]' : ''} ==========\n`);

  const expenseStats = await migrateExpenseCategories(dryRun);
  console.log('\n========== EXPENSE MIGRATION SUMMARY ==========');
  console.log(`Total Processed: ${expenseStats.totalExpensesProcessed}`);
  console.log(`Migrated: ${expenseStats.expensesMigrated}`);
  console.log(`Skipped: ${expenseStats.expensesSkipped}`);
  console.log(`Errors: ${expenseStats.expensesErrors}`);

  const incomeStats = await migrateIncomeCategories(dryRun);
  console.log('\n========== INCOME MIGRATION SUMMARY ==========');
  console.log(`Total Processed: ${incomeStats.totalIncomeProcessed}`);
  console.log(`Migrated: ${incomeStats.incomeMigrated}`);
  console.log(`Skipped: ${incomeStats.incomeSkipped}`);
  console.log(`Errors: ${incomeStats.incomeErrors}`);

  return {
    expenses: expenseStats,
    income: incomeStats,
  };
}

/**
 * Validate all expenses have required category fields
 */
export async function validateCategoryFields(): Promise<{
  valid: number;
  invalid: number;
  details: string[];
}> {
  const result = {
    valid: 0,
    invalid: 0,
    details: [] as string[],
  };

  try {
    // Check expenses
    const expenses = await Expense.find({});

    for (const expense of expenses) {
      const isValid =
        expense.main_category &&
        expense.main_category.trim() !== '' &&
        expense.sub_category &&
        expense.sub_category.trim() !== '';

      if (isValid) {
        result.valid++;
      } else {
        result.invalid++;
        result.details.push(
          `Expense ${expense._id}: main_category="${expense.main_category}", sub_category="${expense.sub_category}"`
        );
      }
    }

    // Check income
    const incomes = await Income.find({});

    for (const income of incomes) {
      const isValid = income.income_source && income.income_source.trim() !== '';

      if (isValid) {
        result.valid++;
      } else {
        result.invalid++;
        result.details.push(`Income ${income._id}: income_source="${income.income_source}"`);
      }
    }

    console.log(`\n========== VALIDATION RESULTS ==========`);
    console.log(`Valid Records: ${result.valid}`);
    console.log(`Invalid Records: ${result.invalid}`);

    if (result.details.length > 0) {
      console.log('\nInvalid Records:');
      result.details.forEach(detail => console.log(`  - ${detail}`));
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('Error during validation:', errorMsg);
  }

  return result;
}

/**
 * Generate migration report
 */
export async function generateMigrationReport(): Promise<void> {
  console.log('\n========== CATEGORY MIGRATION REPORT ==========\n');

  // Count records
  const totalExpenses = await Expense.countDocuments({});
  const expensesWithCategories = await Expense.countDocuments({
    main_category: { $exists: true, $not: { $in: [null, ''] } },
    sub_category: { $exists: true, $not: { $in: [null, ''] } },
  });

  const totalIncome = await Income.countDocuments({});
  const incomeWithSource = await Income.countDocuments({
    income_source: { $exists: true, $not: { $in: [null, ''] } },
  });

  console.log('EXPENSES:');
  console.log(`  Total: ${totalExpenses}`);
  console.log(`  With Categories: ${expensesWithCategories}`);
  console.log(`  Missing Categories: ${totalExpenses - expensesWithCategories}`);
  console.log(`  Coverage: ${totalExpenses > 0 ? ((expensesWithCategories / totalExpenses) * 100).toFixed(2) : 0}%`);

  console.log('\nINCOME:');
  console.log(`  Total: ${totalIncome}`);
  console.log(`  With Source: ${incomeWithSource}`);
  console.log(`  Missing Source: ${totalIncome - incomeWithSource}`);
  console.log(`  Coverage: ${totalIncome > 0 ? ((incomeWithSource / totalIncome) * 100).toFixed(2) : 0}%`);

  // Category distribution
  const expensesByCategory = await Expense.aggregate([
    { $match: { main_category: { $exists: true, $ne: null } } },
    { $group: { _id: '$main_category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  console.log('\nEXPENSES BY CATEGORY:');
  expensesByCategory.forEach((cat: any) => {
    console.log(`  ${cat._id}: ${cat.count}`);
  });

  // Income distribution
  const incomeBySource = await Income.aggregate([
    { $match: { income_source: { $exists: true, $ne: null } } },
    { $group: { _id: '$income_source', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  console.log('\nINCOME BY SOURCE:');
  incomeBySource.forEach((source: any) => {
    console.log(`  ${source._id}: ${source.count}`);
  });
}
