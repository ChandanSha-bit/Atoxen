/**
 * Atoxen Database Seeder
 * Seeds ingredients and products collections from JSON files.
 *
 * Usage:
 *   node scripts/seed.js              — seed all
 *   node scripts/seed.js --ingredients — seed only ingredients
 *   node scripts/seed.js --products    — seed only products
 *   node scripts/seed.js --clear       — clear all collections first
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const mongoose    = require('mongoose');
const Ingredient  = require('../models/Ingredient');
const Product     = require('../models/Product');
const ingredients = require('../data/ingredients.json');
const products    = require('../data/indian_products.json');

const args        = process.argv.slice(2);
const seedAll     = args.length === 0;
const doIngredients = seedAll || args.includes('--ingredients');
const doProducts    = seedAll || args.includes('--products');
const doClear       = args.includes('--clear');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI || MONGODB_URI.includes('localhost')) {
  console.log('\n⚠️  Warning: Using local MongoDB URI.');
  console.log('   To use Atlas, set MONGODB_URI in your .env file.\n');
}

async function seedIngredients() {
  console.log('\n📦 Seeding ingredients...');

  if (doClear) {
    await Ingredient.deleteMany({});
    console.log('   Cleared existing ingredients.');
  }

  let inserted = 0;
  let skipped  = 0;

  for (const item of ingredients) {
    try {
      await Ingredient.updateOne(
        { name: item.name.toLowerCase() },
        {
          $setOnInsert: {
            name:        item.name.toLowerCase(),
            aliases:     (item.aliases || []).map(a => a.toLowerCase()),
            cas:         item.cas || null,
            safety:      item.safety,
            description: item.description || '',
            sideEffects: item.sideEffects || '',
            sources:     item.sources || [],
          },
        },
        { upsert: true }
      );
      inserted++;
    } catch (err) {
      console.warn(`   ⚠ Skipped "${item.name}": ${err.message}`);
      skipped++;
    }
  }

  console.log(`   ✓ ${inserted} ingredients upserted, ${skipped} skipped.`);
}

async function seedProducts() {
  console.log('\n🛒 Seeding Indian products...');

  if (doClear) {
    await Product.deleteMany({});
    console.log('   Cleared existing products.');
  }

  let inserted = 0;
  let skipped  = 0;

  for (const item of products) {
    try {
      await Product.updateOne(
        { name: item.name },
        {
          $setOnInsert: {
            name:        item.name,
            brand:       item.brand || '',
            category:    item.category || 'other',
            barcode:     item.barcode || null,
            aliases:     item.aliases || [],
            ingredients: item.ingredients || [],
            country:     'India',
          },
        },
        { upsert: true }
      );
      inserted++;
    } catch (err) {
      console.warn(`   ⚠ Skipped "${item.name}": ${err.message}`);
      skipped++;
    }
  }

  console.log(`   ✓ ${inserted} products upserted, ${skipped} skipped.`);
}

async function main() {
  console.log('🌱 Atoxen Database Seeder');
  console.log('─'.repeat(40));
  console.log(`   URI: ${MONGODB_URI?.replace(/\/\/.*@/, '//***@') || 'not set'}`);

  try {
    await mongoose.connect(MONGODB_URI || 'mongodb://localhost:27017/atoxen', {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`   Connected to: ${mongoose.connection.host}`);

    if (doIngredients) await seedIngredients();
    if (doProducts)    await seedProducts();

    // Print collection counts
    console.log('\n📊 Collection counts:');
    console.log(`   Ingredients: ${await Ingredient.countDocuments()}`);
    console.log(`   Products:    ${await Product.countDocuments()}`);

    console.log('\n✅ Seeding complete!\n');
  } catch (err) {
    console.error('\n❌ Seeding failed:', err.message);
    console.error('\nTroubleshooting:');
    console.error('  1. Check your MONGODB_URI in .env');
    console.error('  2. Ensure your IP is whitelisted in Atlas Network Access');
    console.error('  3. Verify your Atlas username/password\n');
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

main();
