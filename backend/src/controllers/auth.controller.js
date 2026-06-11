const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { query } = require('../config/db');
const { generateAccessToken, generateRefreshToken, verifyToken } = require('../utils/jwt.utils');

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: false,
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const logLogin = async (userId, email, status, req, method, failureReason = null) => {
  try {
    await query(
      `INSERT INTO login_logs (user_id, email, status, ip_address, user_agent, login_method, failure_reason)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, email, status, req.ip, req.headers['user-agent'], method, failureReason]
    );
  } catch (err) {
    console.error('Failed to write login log:', err.message);
  }
};

const signup = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const email = req.body.email.toLowerCase().trim();
  const { password } = req.body;
  try {
    const existing = await query('SELECT id FROM users WHERE LOWER(email) = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await query(
      `INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'user') RETURNING id, email, role`,
      [email, passwordHash]
    );
    const user = result.rows[0];

    await logLogin(user.id, email, 'success', req, 'email');

    const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
    const refreshToken = generateRefreshToken({ id: user.id });

    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    return res.status(201).json({ accessToken, user });
  } catch (err) {
    console.error('Signup error:', err.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const login = async (req, res) => {
  const email = req.body.email.toLowerCase().trim();
  const { password } = req.body;
  try {
    const result = await query('SELECT * FROM users WHERE LOWER(email) = $1', [email]);
    if (result.rows.length === 0) {
      await logLogin(null, email, 'failed', req, 'email', 'User not found');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = result.rows[0];

    if (!user.is_active) {
      await logLogin(user.id, email, 'failed', req, 'email', 'Account deactivated');
      return res.status(401).json({ message: 'Account is deactivated' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      await logLogin(user.id, email, 'failed', req, 'email', 'Wrong password');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
    const refreshToken = generateRefreshToken({ id: user.id });

    await logLogin(user.id, email, 'success', req, 'email');

    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    return res.json({
      accessToken,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const refresh = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) {
    return res.status(401).json({ message: 'No refresh token' });
  }

  try {
    const decoded = verifyToken(token);
    const result = await query('SELECT id, email, role FROM users WHERE id = $1', [decoded.id]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'User not found' });
    }

    const user = result.rows[0];
    const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
    return res.json({ accessToken });
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
};

const logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('refreshToken', COOKIE_OPTIONS);
    res.clearCookie('connect.sid', { path: '/' });
    return res.json({ message: 'Logged out' });
  });
};

const getMe = (req, res) => {
  return res.json({ user: req.user });
};

module.exports = { signup, login, refresh, logout, getMe };
