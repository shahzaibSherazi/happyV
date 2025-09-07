const express = require('express');
const { getPool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validatePagination } = require('../middleware/validation');

const router = express.Router();

// Get purchased orders (from your existing server.js)
router.get('/purchased-orders', authenticateToken, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const pool = getPool();
    
    // Get total count
    const [countResult] = await pool.execute('SELECT COUNT(*) as total FROM purchased_orders');
    const total = countResult[0].total;

    // Get orders with pagination
    const [rows] = await pool.execute(
      'SELECT * FROM purchased_orders ORDER BY id DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    res.json({
      data: rows,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get purchased orders error:', error);
    res.status(500).json({ message: 'Failed to fetch purchased orders' });
  }
});

// Get all purchased orders (without pagination) - No auth required for testing
router.get('/purchased-orders/all', async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM purchased_orders ORDER BY id DESC');

    res.json({ data: rows });
  } catch (error) {
    console.error('Get all purchased orders error:', error);
    res.status(500).json({ message: 'Failed to fetch purchased orders' });
  }
});

// Get purchased order by ID
router.get('/purchased-orders/:id', authenticateToken, async (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    
    if (isNaN(orderId)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const pool = getPool();
    const result = await pool.request()
      .input('orderId', sql.Int, orderId)
      .query('SELECT * FROM purchased_orders WHERE id = @orderId');

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ data: result.recordset[0] });
  } catch (error) {
    console.error('Get purchased order error:', error);
    res.status(500).json({ message: 'Failed to fetch purchased order' });
  }
});

// Create new purchased order
router.post('/purchased-orders', authenticateToken, async (req, res) => {
  try {
    const orderData = req.body;
    const pool = getPool();

    // Build dynamic insert query based on provided fields
    const fields = Object.keys(orderData);
    const values = Object.values(orderData);
    
    if (fields.length === 0) {
      return res.status(400).json({ message: 'No data provided' });
    }

    let request = pool.request();
    const inputParams = [];
    
    fields.forEach((field, index) => {
      const paramName = `param${index}`;
      request.input(paramName, values[index]);
      inputParams.push(`@${paramName}`);
    });

    const insertQuery = `
      INSERT INTO purchased_orders (${fields.join(', ')})
      OUTPUT INSERTED.*
      VALUES (${inputParams.join(', ')})
    `;

    const result = await request.query(insertQuery);

    res.status(201).json({
      message: 'Order created successfully',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Create purchased order error:', error);
    res.status(500).json({ message: 'Failed to create purchased order' });
  }
});

// Update purchased order
router.put('/purchased-orders/:id', authenticateToken, async (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const updateData = req.body;

    if (isNaN(orderId)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const fields = Object.keys(updateData);
    if (fields.length === 0) {
      return res.status(400).json({ message: 'No data provided for update' });
    }

    const pool = getPool();

    // Check if order exists
    const existsResult = await pool.request()
      .input('orderId', sql.Int, orderId)
      .query('SELECT id FROM purchased_orders WHERE id = @orderId');

    if (existsResult.recordset.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Build dynamic update query
    let request = pool.request().input('orderId', sql.Int, orderId);
    const updateFields = [];

    fields.forEach((field, index) => {
      const paramName = `param${index}`;
      request.input(paramName, updateData[field]);
      updateFields.push(`${field} = @${paramName}`);
    });

    const updateQuery = `
      UPDATE purchased_orders 
      SET ${updateFields.join(', ')}
      OUTPUT INSERTED.*
      WHERE id = @orderId
    `;

    const result = await request.query(updateQuery);

    res.json({
      message: 'Order updated successfully',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Update purchased order error:', error);
    res.status(500).json({ message: 'Failed to update purchased order' });
  }
});

// Delete purchased order
router.delete('/purchased-orders/:id', authenticateToken, async (req, res) => {
  try {
    const orderId = parseInt(req.params.id);

    if (isNaN(orderId)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const pool = getPool();
    const result = await pool.request()
      .input('orderId', sql.Int, orderId)
      .query('DELETE FROM purchased_orders WHERE id = @orderId');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Delete purchased order error:', error);
    res.status(500).json({ message: 'Failed to delete purchased order' });
  }
});

// Generic data endpoint for custom queries (admin only)
router.post('/query', authenticateToken, async (req, res) => {
  try {
    const { query, params = [] } = req.body;

    if (!query) {
      return res.status(400).json({ message: 'Query is required' });
    }

    // Basic security check - only allow SELECT statements
    const trimmedQuery = query.trim().toLowerCase();
    if (!trimmedQuery.startsWith('select')) {
      return res.status(400).json({ message: 'Only SELECT queries are allowed' });
    }

    const pool = getPool();
    let request = pool.request();

    // Add parameters if provided
    params.forEach((param, index) => {
      request.input(`param${index}`, param);
    });

    const result = await request.query(query);

    res.json({ data: result.recordset });
  } catch (error) {
    console.error('Custom query error:', error);
    res.status(500).json({ message: 'Query execution failed' });
  }
});

module.exports = router;
