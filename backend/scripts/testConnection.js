/**
 * Quick MongoDB connection test
 * Usage: node scripts/testConnection.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');

const URI = process.env.MONGODB_URI;

async function test() {
  console.log('\n🔌 Testing MongoDB connection...');
  console.log(`   URI: ${URI?.replace(/\/\/.*@/, '//***@') || '(not set — using localhost)'}\n`);

  try {
    const start = Date.now();
    await mongoose.connect(URI || 'mongodb://localhost:27017/atoxen', {
      serverSelectionTimeoutMS: 10000,
    });
    const ms = Date.now() - start;

    console.log(`✅ Connected successfully! (${ms}ms)`);
    console.log(`   Host:     ${mongoose.connection.host}`);
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   State:    ${mongoose.connection.readyState === 1 ? 'connected' : 'unknown'}\n`);

    // List collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    if (collections.length > 0) {
      console.log('📁 Existing collections:');
      for (const col of collections) {
        const count = await mongoose.connection.db.collection(col.name).countDocuments();
        console.log(`   ${col.name}: ${count} documents`);
      }
    } else {
      console.log('📁 No collections yet (database is empty — run seed.js)');
    }
    console.log('');
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
    console.error('\nTroubleshooting:');
    console.error('  1. Check MONGODB_URI in .env');
    console.error('  2. Whitelist your IP in Atlas → Network Access → Add IP Address');
    console.error('  3. Check username/password in the connection string');
    console.error('  4. Ensure cluster is not paused in Atlas\n');
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

test();
