import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCsrfToken, isValidCsrfToken } from '../utils/csrf';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [csrfToken] = useState(getCsrfToken);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If a protected page sent the user here, go back there after logging in
  const from = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // CSRF check: the hidden field must match this session's token
    const submittedToken = new FormData(e.currentTarget).get('csrfToken');
    if (!isValidCsrfToken(submittedToken)) {
      setError('Security check failed. Please refresh the page and try again.');
      return;
    }

    if (!username.trim() || !password) {
      setError('Please enter both username and password');
      return;
    }

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>Log In</h2>
      <p className="auth-subtitle">Welcome back to BacklogBuddy</p>

      {error && <div className="form-error" role="alert">{error}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <input type="hidden" name="csrfToken" value={csrfToken} />

        <div className="form-group">
          <label htmlFor="username" className="form-label">Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password" className="form-label">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="form-input"
          />
        </div>

        <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      <p className="auth-switch">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}

export default LoginPage;