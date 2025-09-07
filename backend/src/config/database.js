const mysql = require('mysql2/promise');

const config = {
  host: process.env.DB_SERVER || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'mydb',
  port: parseInt(process.env.DB_PORT) || 3306,
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0
};

let pool;

const connectDB = async () => {
  try {
    if (!pool) {
      pool = mysql.createPool(config);
      // Test the connection
      const connection = await pool.getConnection();
      await connection.ping();
      connection.release();
      console.log('✅ Connected to MySQL database');
    }
    return pool;
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    throw err;
  }
};

const getPool = () => {
  if (!pool) {
    throw new Error('Database not connected. Call connectDB() first.');
  }
  return pool;
};

const closeDB = async () => {
  try {
    if (pool) {
      await pool.end();
      pool = null;
      console.log('📴 Database connection closed');
    }
  } catch (err) {
    console.error('Error closing database connection:', err.message);
  }
};

// Handle process termination
process.on('SIGINT', async () => {
  await closeDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closeDB();
  process.exit(0);
});

module.exports = {
  connectDB,
  getPool,
  closeDB,
  mysql
};
