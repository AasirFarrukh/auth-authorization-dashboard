import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function OAuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token  = params.get('accessToken');

    if (!token) {
      navigate('/login');
      return;
    }

    localStorage.setItem('accessToken', token);

    api.get('/auth/me')
      .then(() => navigate('/dashboard'))
      .catch(() => {
        localStorage.removeItem('accessToken');
        navigate('/login');
      });
  }, [navigate]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', color: '#6B7280' }}>
      Completing sign-in…
    </div>
  );
}
