import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* Consistent stroke-style SVG icons — same size, weight, and color */
const NavShield = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L4 6v6c0 5.25 3.75 10.15 8 11.25C16.25 22.15 20 17.25 20 12V6l-8-4zm0 2.18l6 3.11V12c0 3.88-2.73 7.52-6 8.47-3.27-.95-6-4.59-6-8.47V7.29l6-3.11z"/>
  </svg>
);

const IdIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2"/>
    <circle cx="8" cy="12" r="2"/>
    <path d="M14 10h4M14 14h4"/>
  </svg>
);

const EmailIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <path d="M2 8l10 6 10-6"/>
  </svg>
);

const RoleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L4 6v6c0 5.25 3.75 10.15 8 11.25C16.25 22.15 20 17.25 20 12V6l-8-4z"/>
  </svg>
);

const StatusIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M9 12l2 2 4-4"/>
  </svg>
);

const roleBadgeClass = (role) =>
  `role-badge role-badge-${role === 'admin' ? 'admin' : role === 'manager' ? 'manager' : 'user'}`;

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <div>
      <nav className="dark-nav">
        <span className="nav-logo">
          <NavShield />
          Auth Dashboard
        </span>
        <div className="nav-right">
          <span className="nav-email">{user?.email}</span>
          <span className={roleBadgeClass(user?.role)}>{user?.role}</span>
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="page-content">
        <div className="welcome-section">
          <div className="welcome-heading">
            Hello, <span className="accent">{user?.email?.split('@')[0]}</span>
          </div>
          <div className="welcome-sub">
            Signed in as {user?.role} · access control active
          </div>
        </div>

        <div className="glass-card">
          <div className="glass-card-title">Account Details</div>
          <div className="detail-row">
            <span className="detail-key"><IdIcon /> User ID</span>
            <span className="detail-val" style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.82rem' }}>{user?.id}</span>
          </div>
          <div className="detail-row">
            <span className="detail-key"><EmailIcon /> Email</span>
            <span className="detail-val">{user?.email}</span>
          </div>
          <div className="detail-row">
            <span className="detail-key"><RoleIcon /> Role</span>
            <span className={roleBadgeClass(user?.role)}>{user?.role}</span>
          </div>
          <div className="detail-row">
            <span className="detail-key"><StatusIcon /> Status</span>
            <span style={{ display: 'flex', alignItems: 'center', color: 'var(--success)', fontWeight: 500 }}>
              <span className="status-dot status-dot-active" />
              Active
            </span>
          </div>
        </div>

        {(user?.role === 'admin' || user?.role === 'manager') && (
          <div className="glass-card delay-1">
            <div className="glass-card-title">Quick Navigation</div>
            <div className="nav-links">
              {user?.role === 'admin' && (
                <Link to="/admin" className="nav-card nav-card-admin">→ Admin Panel</Link>
              )}
              <Link to="/manager" className="nav-card nav-card-manager">→ Manager View</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
