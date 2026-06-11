import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const roleBadgeClass = (role) =>
  `role-badge role-badge-${role === 'admin' ? 'admin' : role === 'manager' ? 'manager' : 'user'}`;

function UserManagement() {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [msgs, setMsgs]         = useState({});
  const [globalMsg, setGlobalMsg] = useState(null);
  const { user: currentUser }   = useAuth();

  useEffect(() => {
    api.get('/admin/users')
      .then(({ data }) => setUsers(data.users))
      .finally(() => setLoading(false));
  }, []);

  const showMsg = (id, ok, text, duration = 2000) => {
    setMsgs(prev => ({ ...prev, [id]: { ok, text } }));
    setTimeout(() => setMsgs(prev => { const n = { ...prev }; delete n[id]; return n; }), duration);
  };

  const changeRole = async (id, role) => {
    try {
      await api.patch(`/admin/users/${id}/role`, { role });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
      showMsg(id, true, 'Role updated', 3000);
    } catch {
      showMsg(id, false, 'Update failed', 3000);
    }
  };

  const toggleStatus = async (id, isActive) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}/status`, { is_active: !isActive });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: data.user.is_active } : u));
      showMsg(id, true, isActive ? 'User deactivated' : 'User activated');
    } catch {
      showMsg(id, false, 'Update failed');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      setGlobalMsg('User deleted successfully');
      setTimeout(() => setGlobalMsg(null), 2000);
    } catch {
      showMsg(id, false, 'Delete failed');
    }
  };

  if (loading) return <div style={{ color: 'var(--text-muted)', padding: '1rem 0', fontFamily: 'Space Mono, monospace', fontSize: '0.8rem' }}>Loading users…</div>;

  return (
    <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
      {globalMsg && (
        <div style={{ padding: '0.5rem 1rem', background: 'rgba(34,197,94,0.1)', color: 'var(--success)', fontSize: '0.8rem', fontFamily: 'Space Mono, monospace' }}>
          {globalMsg}
        </div>
      )}
      <table className="dark-table">
        <thead>
          <tr>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Change Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>{u.email}</td>
              <td><span className={roleBadgeClass(u.role)}>{u.role}</span></td>
              <td>
                <span className={`status-dot ${u.is_active ? 'status-dot-active' : 'status-dot-inactive'}`} />
                <span style={{ color: u.is_active ? 'var(--success)' : 'var(--danger)', fontWeight: 500 }}>
                  {u.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                {String(u.id) === String(currentUser?.id) ? (
                  <span className={roleBadgeClass(u.role)}>{u.role}</span>
                ) : (
                  <>
                    <select
                      className="role-select"
                      value={u.role}
                      onChange={e => changeRole(u.id, e.target.value)}
                    >
                      <option value="admin">admin</option>
                      <option value="manager">manager</option>
                      <option value="user">user</option>
                    </select>
                    {msgs[u.id] && (
                      <div className={msgs[u.id].ok ? 'inline-ok' : 'inline-err'}>
                        {msgs[u.id].text}
                      </div>
                    )}
                  </>
                )}
              </td>
              <td>
                {String(u.id) !== String(currentUser?.id) ? (
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <button
                      onClick={() => toggleStatus(u.id, u.is_active)}
                      style={{
                        padding: '0.25rem 0.6rem',
                        fontSize: '0.75rem',
                        fontFamily: 'Space Mono, monospace',
                        background: 'transparent',
                        border: `1px solid ${u.is_active ? 'var(--danger)' : 'var(--success)'}`,
                        color: u.is_active ? 'var(--danger)' : 'var(--success)',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => deleteUser(u.id)}
                      style={{
                        padding: '0.25rem 0.6rem',
                        fontSize: '0.75rem',
                        fontFamily: 'Space Mono, monospace',
                        background: 'var(--danger)',
                        border: 'none',
                        color: '#fff',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      🗑 Delete
                    </button>
                  </div>
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontFamily: 'Space Mono, monospace' }}>—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LoginLogs() {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/logs')
      .then(({ data }) => setLogs(data.logs))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: 'var(--text-muted)', padding: '1rem 0', fontFamily: 'Space Mono, monospace', fontSize: '0.8rem' }}>Loading logs…</div>;

  return (
    <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
      <table className="dark-table">
        <thead>
          <tr>
            <th>Email</th>
            <th>Status</th>
            <th>Method</th>
            <th>IP Address</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log.id} className={log.status === 'success' ? 'log-row-success' : 'log-row-failed'}>
              <td>{log.email}</td>
              <td>
                <span style={{
                  color: log.status === 'success' ? 'var(--success)' : 'var(--danger)',
                  fontWeight: 600, fontSize: '0.8rem',
                  fontFamily: 'Space Mono, monospace',
                }}>
                  {log.status}
                </span>
              </td>
              <td>{log.login_method}</td>
              <td className="mono muted">{log.ip_address || '—'}</td>
              <td className="mono muted">{new Date(log.timestamp).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminPanel() {
  const [tab, setTab]    = useState('users');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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

      <div className="page-content-wide">
        <div className="admin-heading">Admin Panel</div>

        <div className="admin-tabs">
          <button className={`admin-tab${tab === 'users' ? ' active' : ''}`} onClick={() => setTab('users')}>
            User Management
          </button>
          <button className={`admin-tab${tab === 'logs' ? ' active' : ''}`} onClick={() => setTab('logs')}>
            Login Logs
          </button>
        </div>

        {tab === 'users' ? <UserManagement /> : <LoginLogs />}

        <Link to="/dashboard" className="btn-back">← Back to Dashboard</Link>
      </div>
    </div>
  );
}
