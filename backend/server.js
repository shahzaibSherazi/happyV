const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const config = {
  user: 'root',
  password: '1234',
  server: '127.0.0.1',
  database: 'mydb',
  options: {
    encrypt: true, // Use true for Azure
    trustServerCertificate: true // For local dev
  }
};

app.get('/api/data', async (req, res) => {
  try {
    await sql.connect(config);
    const result = await sql.query('SELECT * FROM purchased_orders');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.listen(5000, () => console.log('Server running on port 5000'));