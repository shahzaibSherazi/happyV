const express = require('express');
const bcrypt = require('bcryptjs');
const { getPool, sql } = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { validateUserUpdate, validateId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// Get all users (admin only)
router.get('/', authenticateToken, authorizeRole('admin'), validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const pool = getPool();
    
    // Get total count
    const countResult = await pool.request()
      .query('SELECT COUNT(*) as total FROM users WHERE active = 1');
    const total = countResult.recordset[0].total;

    // Get users with pagination
    const result = await pool.request()
      .input('limit', sql.Int, limit)
      .input('offset', sql.Int, offset)
      .query(`
        SELECT id, email, firstName, lastName, role, createdAt, lastLogin
        FROM users 
        WHERE active = 1
        ORDER BY createdAt DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    res.json({
      users: result.recordset,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// Get user by ID
router.get('/:id', authenticateToken, validateId, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    // Users can only view their own profile unless they're admin
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const pool = getPool();
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query('SELECT id, email, firstName, lastName, role, createdAt, lastLogin FROM users WHERE id = @userId AND active = 1');

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: result.recordset[0] });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Failed to fetch user' });
  }
});

// Update user
router.put('/:id', authenticateToken, validateId, validateUserUpdate, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { firstName, lastName, email } = req.body;

    // Users can only update their own profile unless they're admin
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const pool = getPool();

    // Check if user exists
    const userCheck = await pool.request()
      .input('userId', sql.Int, userId)
      .query('SELECT id FROM users WHERE id = @userId AND active = 1');

    if (userCheck.recordset.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // If email is being updated, check if it's already taken
    if (email) {
      const emailCheck = await pool.request()
        .input('email', sql.VarChar, email)
        .input('userId', sql.Int, userId)
        .query('SELECT id FROM users WHERE email = @email AND id != @userId');

      if (emailCheck.recordset.length > 0) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    // Build update query dynamically
    let updateFields = [];
    let request = pool.request().input('userId', sql.Int, userId);

    if (firstName) {
      updateFields.push('firstName = @firstName');
      request.input('firstName', sql.VarChar, firstName);
    }
    if (lastName) {
      updateFields.push('lastName = @lastName');
      request.input('lastName', sql.VarChar, lastName);
    }
    if (email) {
      updateFields.push('email = @email');
      request.input('email', sql.VarChar, email);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    updateFields.push('updatedAt = @updatedAt');
    request.input('updatedAt', sql.DateTime, new Date());

    const updateQuery = `
      UPDATE users 
      SET ${updateFields.join(', ')}
      OUTPUT INSERTED.id, INSERTED.email, INSERTED.firstName, INSERTED.lastName, INSERTED.role
      WHERE id = @userId
    `;

    const result = await request.query(updateQuery);

    res.json({
      message: 'User updated successfully',
      user: result.recordset[0]
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Failed to update user' });
  }
});

// Delete user (soft delete)
router.delete('/:id', authenticateToken, authorizeRole('admin'), validateId, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    // Prevent admin from deleting themselves
    if (req.user.id === userId) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const pool = getPool();
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .input('updatedAt', sql.DateTime, new Date())
      .query('UPDATE users SET active = 0, updatedAt = @updatedAt WHERE id = @userId AND active = 1');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Failed to delete user' });
  }
});

// Change password
router.put('/:id/password', authenticateToken, validateId, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { currentPassword, newPassword } = req.body;

    // Users can only change their own password unless they're admin
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters long' });
    }

    const pool = getPool();

    // Get current password hash
    const userResult = await pool.request()
      .input('userId', sql.Int, userId)
      .query('SELECT password FROM users WHERE id = @userId AND active = 1');

    if (userResult.recordset.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify current password (unless admin is changing another user's password)
    if (req.user.role !== 'admin' || req.user.id === userId) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required' });
      }

      const isValidPassword = await bcrypt.compare(currentPassword, userResult.recordset[0].password);
      if (!isValidPassword) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
    }

    // Hash new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await pool.request()
      .input('userId', sql.Int, userId)
      .input('password', sql.VarChar, hashedPassword)
      .input('updatedAt', sql.DateTime, new Date())
      .query('UPDATE users SET password = @password, updatedAt = @updatedAt WHERE id = @userId');

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Failed to change password' });
  }
});

module.exports = router;
