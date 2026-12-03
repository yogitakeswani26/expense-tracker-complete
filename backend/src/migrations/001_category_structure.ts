/**
 * Migration: 001_category_structure
 * Purpose: Migrate all expenses and income records to new category structure
 * Date: 2026-12-03
 *
 * Run with: npm run migrate 001_category_structure
 * Run with dry-run: npm run migrate:dry-run 001_category_structure
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import {
  runCategoryMigrations,
  validateCategoryFields,
  generateMigrationReport,
} from '../utils/categoryMigration';

dotenv.config();

async function up(): Promise<void> {
  console.log('Starting category structure migration (UP)...\n');

  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/paisapilot';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB\n');

    // Run migrations with dry-run first
    console.log('=== PERFORMING DRY RUN ===\n');
    await runCategoryMigrations(true);

    // Ask for confirmation (in real CLI, this would be interactive)
    // For now, we'll automatically proceed
    console.log('\n=== PROCEEDING WITH ACTUAL MIGRATION ===\n');
    await runCategoryMigrations(false);

    // Validate results
    console.log('\n=== VALIDATING RESULTS ===\n');
    await validateCategoryFields();

    // Generate report
    console.log('\n=== MIGRATION REPORT ===\n');
    await generateMigrationReport();

    console.log('\n✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
}

async function down(): Promise<void> {
  console.log('Rolling back category structure migration (DOWN)...\n');

  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/paisapilot';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB\n');

    // Note: Rollback is not recommended for this migration
    // as it would lose the structured category data
    console.log('⚠️  WARNING: Rollback is not recommended for this migration.');
    console.log('The migration adds new fields; rolling back would require manual data restoration.');
    console.log('Migration completed. No automatic rollback performed.\n');

    console.log('If you need to rollback, please:');
    console.log('1. Restore a backup of your database');
    console.log('2. Or manually remove main_category, sub_category, and income_source fields');
  } catch (error) {
    console.error('❌ Rollback failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
}

async function dryRun(): Promise<void> {
  console.log('Running category structure migration in DRY-RUN mode...\n');

  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/paisapilot';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB\n');

    // Run migrations with dry-run
    await runCategoryMigrations(true);

    // Validate current state
    console.log('\n=== CURRENT STATE VALIDATION ===\n');
    await validateCategoryFields();

    // Generate report
    console.log('\n=== CURRENT STATE REPORT ===\n');
    await generateMigrationReport();

    console.log('\n✅ Dry-run completed. No changes were made.');
  } catch (error) {
    console.error('❌ Dry-run failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
}

// CLI argument handling
const args = process.argv.slice(2);
const command = args[0] || 'up';

if (command === 'up') {
  up();
} else if (command === 'down') {
  down();
} else if (command === 'dry-run' || command === 'dryrun') {
  dryRun();
} else {
  console.log('Unknown command:', command);
  console.log('Available commands: up, down, dry-run');
  process.exit(1);
}
