const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const { query } = require('./db');

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value?.toLowerCase().trim();
        if (!email) {
          console.error('[Google OAuth] No email in profile:', JSON.stringify(profile));
          return done(new Error('No email returned from Google profile'), null);
        }

        let result = await query('SELECT * FROM users WHERE oauth_provider = $1 AND oauth_id = $2', [
          'google',
          profile.id,
        ]);

        let user;
        if (result.rows.length === 0) {
          const insert = await query(
            `INSERT INTO users (email, oauth_provider, oauth_id, role)
             VALUES ($1, 'google', $2, 'user') RETURNING id, email, role`,
            [email, profile.id]
          );
          user = insert.rows[0];
        } else {
          user = result.rows[0];
        }

        await query(
          `INSERT INTO login_logs (user_id, email, status, login_method) VALUES ($1, $2, 'success', 'google')`,
          [user.id, email]
        );

        console.log(`[Google OAuth] Login success: ${email} (${user.id})`);
        return done(null, user);
      } catch (err) {
        console.error('[Google OAuth] Strategy error:', err.message, err.stack);
        return done(err, null);
      }
    }
  )
);

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails && profile.emails[0] ? profile.emails[0].value.toLowerCase().trim() : `${profile.username}@github.local`;
        let result = await query('SELECT * FROM users WHERE oauth_provider = $1 AND oauth_id = $2', [
          'github',
          String(profile.id),
        ]);

        let user;
        if (result.rows.length === 0) {
          const insert = await query(
            `INSERT INTO users (email, oauth_provider, oauth_id, role)
             VALUES ($1, 'github', $2, 'user') RETURNING id, email, role`,
            [email, String(profile.id)]
          );
          user = insert.rows[0];
        } else {
          user = result.rows[0];
        }

        await query(
          `INSERT INTO login_logs (user_id, email, status, login_method) VALUES ($1, $2, 'success', 'github')`,
          [user.id, email]
        );

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const result = await query('SELECT id, email, role FROM users WHERE id = $1', [id]);
    done(null, result.rows[0]);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
