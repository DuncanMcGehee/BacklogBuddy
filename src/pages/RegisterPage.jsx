import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCsrfToken, isValidCsrfToken } from '../utils/csrf';
import { validateUsername, validatePassword } from '../utils/validation';

function RegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('regular');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [csrfToken] = useState(getCsrfToken);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Returns an object of field errors; empty means everything is valid
  const validate = () => {
    const newErrors = {};

    const usernameError = validateUsername(username.trim());
    if (usernameError) {
      newErrors.username = usernameError;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      newErrors.password = passwordError;
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // CSRF check: the hidden field must match this session's token
    const submittedToken = new FormData(e.currentTarget).get('csrfToken');
    if (!isValidCsrfToken(submittedToken)) {
      setFormError('Security check failed. Please refresh the page and try again.');
      return;
    }

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await register(username.trim(), password, role);
      navigate('/', { replace: true });
    } catch (err) {
      setFormError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>Create an Account</h2>
      <p className="auth-subtitle">Start tracking your game backlog</p>

      {formError && <div className="form-error" role="alert">{formError}</div>}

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
            aria-invalid={Boolean(errors.username)}
            className="form-input"
          />
          {errors.username && <p className="field-error">{errors.username}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="password" className="form-label">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            className="form-input"
          />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            className="form-input"
          />
          {errors.confirmPassword && (
            <p className="field-error">{errors.confirmPassword}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="role" className="form-label">Account Type</label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="form-select"
          >
            <option value="regular">Regular User</option>
            <option value="admin">Admin</option>
          </select>
          <p className="form-hint">
            Demo only: in a real app the server would assign roles.
          </p>
        </div>

        <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}

export default RegisterPage;