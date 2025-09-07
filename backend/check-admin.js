require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const config = {
  host: process.env.DB_SERVER || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'mydb',
  port: parseInt(process.env.DB_PORT) || 3306
};

async function checkAndCreateAdmin() {
  let connection;
  try {
    console.log('🔌 Connecting to MySQL...');
    connection = await mysql.createConnection(config);
    console.log('✅ Connected to MySQL');

    // Check if admin user exists
    const [users] = await connection.execute(
      'SELECT id, email, firstName, lastName, role FROM users WHERE email = ?',
      ['admin@happyv.com']
    );

    if (users.length > 0) {
      console.log('✅ Admin user already exists:');
      console.log(users[0]);
    } else {
      console.log('⚠️  Admin user not found. Creating...');
      
      // Hash the password
      const hashedPassword = await bcrypt.hash('admin123', 12);
      
      // Create admin user
      const [result] = await connection.execute(
        'INSERT INTO users (email, password, firstName, lastName, role, active, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        ['admin@happyv.com', hashedPassword, 'Admin', 'User', 'admin', 1, new Date()]
      );
      
      console.log('✅ Admin user created with ID:', result.insertId);
    }

    // Test login credentials
    console.log('\n🔐 Testing login credentials...');
    const [loginUsers] = await connection.execute(
      'SELECT id, email, password, firstName, lastName, role FROM users WHERE email = ? AND active = 1',
      ['admin@happyv.com']
    );

    if (loginUsers.length > 0) {
      const user = loginUsers[0];
      const isValidPassword = await bcrypt.compare('admin123', user.password);
      
      if (isValidPassword) {
        console.log('✅ Login credentials are valid!');
        console.log('User details:', {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role
        });
      } else {
        console.log('❌ Password verification failed');
      }
    } else {
      console.log('❌ User not found during login test');
    }

    await connection.end();
    console.log('📴 Connection closed');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

checkAndCreateAdmin();
