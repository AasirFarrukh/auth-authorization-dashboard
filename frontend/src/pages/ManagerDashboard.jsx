import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const roleBadgeClass = (role) =>
  `role-badge role-badge-${role === 'admin' ? 'admin' : role === 'manager' ? 'manager' : 'user'}`;

export default function ManagerDashboard() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const { user, logout }      = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/admin/manager/users')
      .then(({ data }) => setUsers(data.users))
      .catch(() => setError('Failed to load users.'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <div>
      <nav className="dark-nav">
        <span className="nav-logo">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 6v6c0 5.25 3.75 10.15 8 11.25C16.25 22.15 20 17.25 20 12V6l-8-4zm0 2.18l6 3.11V12c0 3.88-2.73 7.52-6 8.47-3.27-.95-6-4.59-6-8.47V7.29l6-3.11z"/></svg>
          Auth Dashboard
        </span>
        <div className="nav-right">
          <span className="nav-email">{user?.email}</span>
          <span className={roleBadgeClass(user?.role)}>{user?.role}</span>
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="page-content">
        <div className="page-heading">Manager View</div>
        <div className="page-subheading">All registered users in the system</div>

        {error && (
          <div className="form-error" style={{ marginBottom: '1rem' }}>{error}</div>
        )}

        {loading ? (
          <div style={{ color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace', fontSize: '0.8rem', padding: '1rem 0' }}>
            Loading users…
          </div>
        ) : (
          <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="dark-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created At</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.email}</td>
                    <td><span className={roleBadgeClass(u.role)}>{u.role}</span></td>
                    <td className="mono muted">{new Date(u.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Link to="/dashboard" className="btn-back">← Back to Dashboard</Link>
      </div>
    </div>
  );
}
