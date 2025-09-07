require('dotenv').config();
const mysql = require('mysql2/promise');

const config = {
  host: process.env.DB_SERVER || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  port: parseInt(process.env.DB_PORT) || 3306
};

async function createDatabase() {
  let connection;
  try {
    console.log('🔌 Connecting to MySQL server...');
    connection = await mysql.createConnection(config);
    console.log('✅ Connected to MySQL server');

    const dbName = process.env.DB_NAME || 'mydb';
    
    // Create database if it doesn't exist
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`✅ Database '${dbName}' created or already exists`);

    await connection.end();
    console.log('📴 Connection closed');
    
  } catch (error) {
    console.error('❌ Database creation failed:', error.message);
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

createDatabase();
