import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* All brand icons: same filled style, 16×16, color via currentColor */
const ShieldIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L4 6v6c0 5.25 3.75 10.15 8 11.25C16.25 22.15 20 17.25 20 12V6l-8-4zm0 2.18l6 3.11V12c0 3.88-2.73 7.52-6 8.47-3.27-.95-6-4.59-6-8.47V7.29l6-3.11z"/>
  </svg>
);

const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"/>
  </svg>
);

const GithubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12.297c0-6.627-5.373-12-12-12"/>
  </svg>
);

const KeycloakIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L4 6v6c0 5.25 3.75 10.15 8 11.25C16.25 22.15 20 17.25 20 12V6l-8-4zm0 2.18l6 3.11V12c0 3.88-2.73 7.52-6 8.47-3.27-.95-6-4.59-6-8.47V7.29l6-3.11zm-1 3.57v2.18l-1.84 3.08.92.49.92.48L12 16.06l1 1.44.92-.48.92-.49L13 13.43v-2.18l-1-.5-1 .5z"/>
  </svg>
);

/* Eye icons for password visibility toggle */
const EyeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const EyeOffIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

export default function Login() {
  const [mode, setMode] = useState('signin');

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const [signupEmail, setSignupEmail]           = useState('');
  const [signupPassword, setSignupPassword]     = useState('');
  const [showSignupPass, setShowSignupPass]     = useState(false);
  const [confirmPassword, setConfirmPassword]   = useState('');
  const [showConfirmPass, setShowConfirmPass]   = useState(false);
  const [signupError, setSignupError]           = useState('');
  const [signupLoading, setSignupLoading]       = useState(false);

  const { login, signup, loginWithGoogle, loginWithGithub, loginWithKeycloak } = useAuth();
  const navigate = useNavigate();

  const handleSignin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setSignupError('');
    if (signupPassword !== confirmPassword) { setSignupError('Passwords do not match'); return; }
    if (signupPassword.length < 6) { setSignupError('Password must be at least 6 characters'); return; }
    setSignupLoading(true);
    try {
      await signup(signupEmail, signupPassword);
      navigate('/dashboard');
    } catch (err) {
      setSignupError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setSignupLoading(false);
    }
  };

  const switchMode = (next) => { setMode(next); setError(''); setSignupError(''); };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <ShieldIcon />
          <span className="login-title">Auth Dashboard</span>
        </div>
        <div className="login-subtitle">Secure Access Control System</div>

        <div className="auth-tabs">
          <button className={`auth-tab${mode === 'signin' ? ' active' : ''}`} onClick={() => switchMode('signin')}>Sign In</button>
          <button className={`auth-tab${mode === 'signup' ? ' active' : ''}`} onClick={() => switchMode('signup')}>Sign Up</button>
        </div>

        {mode === 'signin' ? (
          <>
            {error && <div className="form-error">{error}</div>}
            <form onSubmit={handleSignin}>
              <label className="field-label">Email</label>
              <input className="dark-input" type="email" placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)} required autoFocus />

              <label className="field-label">Password</label>
              <div className="input-wrapper">
                <input className="dark-input" type={showPass ? 'text' : 'password'} placeholder="••••••••"
                  value={password} onChange={e => setPassword(e.target.value)} required />
                <button type="button" className="input-toggle" onClick={() => setShowPass(v => !v)} tabIndex={-1} aria-label={showPass ? 'Hide password' : 'Show password'}>
                  {showPass ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>

              <button className="btn-primary" type="submit" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          </>
        ) : (
          <>
            {signupError && <div className="form-error">{signupError}</div>}
            <form onSubmit={handleSignup}>
              <label className="field-label">Email</label>
              <input className="dark-input" type="email" placeholder="you@example.com"
                value={signupEmail} onChange={e => setSignupEmail(e.target.value)} required autoFocus />

              <label className="field-label">Password</label>
              <div className="input-wrapper">
                <input className="dark-input" type={showSignupPass ? 'text' : 'password'} placeholder="Min. 6 characters"
                  value={signupPassword} onChange={e => setSignupPassword(e.target.value)} required />
                <button type="button" className="input-toggle" onClick={() => setShowSignupPass(v => !v)} tabIndex={-1} aria-label={showSignupPass ? 'Hide password' : 'Show password'}>
                  {showSignupPass ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>

              <label className="field-label">Confirm Password</label>
              <div className="input-wrapper">
                <input className="dark-input" type={showConfirmPass ? 'text' : 'password'} placeholder="••••••••"
                  value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
                <button type="button" className="input-toggle" onClick={() => setShowConfirmPass(v => !v)} tabIndex={-1} aria-label={showConfirmPass ? 'Hide password' : 'Show password'}>
                  {showConfirmPass ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>

              <button className="btn-primary" type="submit" disabled={signupLoading}>
                {signupLoading ? 'Creating account…' : 'Create Account'}
              </button>
            </form>
          </>
        )}

        <div className="auth-divider">
          <span className="auth-divider-line" />
          <span>or continue with</span>
          <span className="auth-divider-line" />
        </div>

        <button className="btn-social" onClick={loginWithGoogle}><GoogleIcon /> Continue with Google</button>
        <button className="btn-social" onClick={loginWithGithub}><GithubIcon /> Continue with GitHub</button>
        <button className="btn-social" onClick={loginWithKeycloak}><KeycloakIcon /> Continue with Keycloak</button>
      </div>
    </div>
  );
}
