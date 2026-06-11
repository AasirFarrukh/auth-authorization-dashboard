const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const { query } = require('../config/db');

router.get('/users', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await query('SELECT id, email, role, is_active, created_at FROM users ORDER BY created_at DESC');
    res.json({ users: result.rows });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.patch('/users/:id/role', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  if (!['admin', 'manager', 'user'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
  try {
    const result = await query(
      'UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2 RETURNING id, email, role',
      [role, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.patch('/users/:id/status', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  if (String(id) === String(req.user.id)) {
    return res.status(400).json({ message: 'Cannot deactivate your own account' });
  }
  const { is_active } = req.body;
  try {
    const result = await query(
      'UPDATE users SET is_active = $1, updated_at = NOW() WHERE id = $2 RETURNING id, email, role, is_active',
      [is_active, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/users/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  if (String(id) === String(req.user.id)) {
    return res.status(400).json({ message: 'Cannot delete your own account' });
  }
  try {
    const result = await query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/logs', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await query('SELECT * FROM login_logs ORDER BY timestamp DESC LIMIT 500');
    res.json({ logs: result.rows });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/manager/users', verifyToken, requireRole('admin', 'manager'), async (req, res) => {
  try {
    const result = await query('SELECT id, email, role, is_active, created_at FROM users ORDER BY created_at DESC');
    res.json({ users: result.rows });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
