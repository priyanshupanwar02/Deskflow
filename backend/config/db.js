const mongoose = require('./mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/deskflow';
  
  // If the URI contains the <db_password> placeholder, we can fail early to save time
  if (uri.includes('<db_password>')) {
    console.warn('\n========================================================================');
    console.warn('⚠️  DATABASE NOTICE: `<db_password>` placeholder detected in backend/.env');
    console.warn('👉 Please replace `<db_password>` with your actual MongoDB Atlas user password.');
    console.warn('========================================================================');
    
    mongoose.setUseMock(true);
    console.log('\n🚀 Resiliency Fallback Active: Booting DeskFlow on local database (tickets.json)!');
    console.log('   All ticketing operations and SLA features are fully operational.\n');
    return;
  }

  try {
    // Attempt standard MongoDB Connection with an 8-second timeout
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000
    });
    console.log(`\n💚 MongoDB Connected Successfully: ${conn.connection.host}\n`);
  } catch (error) {
    console.error('\n========================================================================');
    console.error(`⚠️  DATABASE CONNECTION ERROR: Failed to connect to MongoDB`);
    console.error(`🔴 Error Details: ${error.message}`);
    console.error('========================================================================');
    console.error('\n🔍 Troubleshooting Tips for MongoDB Atlas:');
    console.error('   1. Check your database username and password in `backend/.env`.');
    console.error('   2. Confirm that your current IP address is whitelisted in MongoDB Atlas.');
    console.error('      (Go to Atlas Console -> Network Access -> IP Access List)');
    console.error('   3. Ensure you have an active internet connection.');
    console.error('========================================================================\n');

    // Switch to persistent local JSON fallback database
    mongoose.setUseMock(true);
    console.log('🚀 Resiliency Fallback Active: Booting DeskFlow on local database (tickets.json)!');
    console.log('   All ticketing operations and SLA features are fully operational.\n');
  }
};

module.exports = connectDB;
