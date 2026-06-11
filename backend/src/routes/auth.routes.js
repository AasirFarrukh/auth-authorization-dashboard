const express = require('express');
const { body } = require('express-validator');
const passport = require('passport');
const router = express.Router();
const { signup, login, refresh, logout, getMe } = require('../controllers/auth.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { generateAccessToken } = require('../utils/jwt.utils');
const { getKeycloakClient } = require('../config/keycloak');
const { query } = require('../config/db');

router.post(
  '/signup',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  signup
);

router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', verifyToken, getMe);

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], prompt: 'select_account' }));
router.get(
  '/google/callback',
  (req, res, next) => {
    passport.authenticate('google', { session: false }, (err, user, info) => {
      if (err) {
        console.error('[Google callback] Passport error:', err.message);
        return res.status(500).json({ message: 'OAuth error', detail: err.message });
      }
      if (!user) {
        console.warn('[Google callback] Auth failed:', info);
        return res.redirect('/auth/login-failed');
      }
      try {
        const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
        return res.redirect(`${process.env.FRONTEND_URL}/auth/callback?accessToken=${accessToken}`);
      } catch (tokenErr) {
        console.error('[Google callback] Token generation error:', tokenErr.message);
        return res.status(500).json({ message: 'Token generation failed' });
      }
    })(req, res, next);
  }
);

router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));
router.get(
  '/github/callback',
  (req, res, next) => {
    passport.authenticate('github', { session: false }, (err, user, info) => {
      if (err) {
        console.error('[GitHub callback] Passport error:', err.message);
        return res.status(500).json({ message: 'OAuth error', detail: err.message });
      }
      if (!user) {
        console.warn('[GitHub callback] Auth failed:', info);
        return res.redirect('/auth/login-failed');
      }
      try {
        const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
        return res.redirect(`${process.env.FRONTEND_URL}/auth/callback?accessToken=${accessToken}`);
      } catch (tokenErr) {
        console.error('[GitHub callback] Token generation error:', tokenErr.message);
        return res.status(500).json({ message: 'Token generation failed' });
      }
    })(req, res, next);
  }
);

router.get('/keycloak', async (req, res) => {
  try {
    const { randomPKCECodeVerifier, calculatePKCECodeChallenge, buildAuthorizationUrl } = await import('openid-client');
    const config = await getKeycloakClient();

    const codeVerifier = randomPKCECodeVerifier();
    const codeChallenge = await calculatePKCECodeChallenge(codeVerifier);

    req.session.keycloakVerifier = codeVerifier;
    console.log('[Keycloak] Verifier stored in session:', !!req.session.keycloakVerifier);
    console.log('[Keycloak] redirect_uri will be:', process.env.KEYCLOAK_CALLBACK_URL);

    const authUrl = buildAuthorizationUrl(config, {
      redirect_uri: process.env.KEYCLOAK_CALLBACK_URL,
      scope: 'openid email profile',
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });

    console.log('[Keycloak] Redirecting to:', authUrl.href);
    req.session.save(() => {
      res.redirect(authUrl.href);
    });
  } catch (err) {
    console.error('[Keycloak] Auth init error:', err);
    res.status(500).json({ message: 'Keycloak auth error', detail: err.message });
  }
});

router.get('/keycloak/callback', async (req, res) => {
  try {
    const { authorizationCodeGrant } = await import('openid-client');
    const config = await getKeycloakClient();

    const codeVerifier = req.session.keycloakVerifier;
    console.log('[Keycloak callback] Verifier from session:', !!codeVerifier);
    console.log('[Keycloak callback] redirect_uri for token exchange:', process.env.KEYCLOAK_CALLBACK_URL);
    console.log('[Keycloak callback] req.url:', req.url);

    const params = new URLSearchParams(req.url.split('?')[1]);
    const currentUrl = new URL(process.env.KEYCLOAK_CALLBACK_URL + '?' + params);
    console.log('[Keycloak callback] currentUrl:', currentUrl.href);

    const tokenSet = await authorizationCodeGrant(config, currentUrl, {
      pkceCodeVerifier: codeVerifier,
    }, {
      redirect_uri: process.env.KEYCLOAK_CALLBACK_URL,
    });

    const claims = tokenSet.claims();
    const email = claims.email.toLowerCase().trim();
    const sub = claims.sub;
    const name = claims.name || claims.preferred_username;

    let result = await query(
      "SELECT * FROM users WHERE oauth_provider='keycloak' AND oauth_id=$1",
      [sub]
    );

    let user = result.rows[0];
    if (!user) {
      const insertResult = await query(
        "INSERT INTO users (email, oauth_provider, oauth_id, role) VALUES ($1, 'keycloak', $2, 'user') RETURNING *",
        [email, sub]
      );
      user = insertResult.rows[0];
    }

    await query(
      "INSERT INTO login_logs (user_id, email, status, login_method, ip_address, user_agent) VALUES ($1, $2, 'success', 'keycloak', $3, $4)",
      [user.id, user.email, req.ip, req.headers['user-agent']]
    );

    const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?accessToken=${accessToken}`);
  } catch (err) {
    console.error('[Keycloak callback] Error message:', err.message);
    console.error('[Keycloak callback] error:', err.error);
    console.error('[Keycloak callback] error_description:', err.error_description);
    console.error('[Keycloak callback] stack:', err.stack);
    res.status(500).json({ message: 'Keycloak callback error', detail: err.message });
  }
});

router.get('/login-failed', (req, res) => {
  res.status(401).json({ message: 'OAuth login failed' });
});

module.exports = router;
