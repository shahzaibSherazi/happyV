require('dotenv').config();
const { connectDB, getPool } = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function testLogin() {
  try {
    console.log('🔌 Connecting to database...');
    await connectDB();
    
    const pool = getPool();
    console.log('✅ Database connected');

    // Check if admin user exists
    console.log('🔍 Looking for admin user...');
    const [users] = await pool.execute(
      'SELECT id, email, password, firstName, lastName, role, active FROM users WHERE email = ?',
      ['admin@happyv.com']
    );

    if (users.length === 0) {
      console.log('❌ Admin user not found');
      return;
    }

    const user = users[0];
    console.log('✅ Admin user found:', {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      active: user.active
    });

    // Test password verification
    console.log('🔐 Testing password...');
    const isValidPassword = await bcrypt.compare('admin123', user.password);
    
    if (isValidPassword) {
      console.log('✅ Password is correct!');
    } else {
      console.log('❌ Password is incorrect');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

testLogin();
