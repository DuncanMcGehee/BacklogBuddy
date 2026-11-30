import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useBacklog } from '../context/BacklogContext';
import { useAuth } from '../context/AuthContext';

function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { entries } = useBacklog();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Marks the link for the current page so screen readers announce it
  const getLinkProps = (path) => ({
    className: `nav-link ${location.pathname === path ? 'active' : ''}`,
    'aria-current': location.pathname === path ? 'page' : undefined
  });

  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="app-title">🎮 BacklogBuddy</Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link to="/" {...getLinkProps('/')}>Browse</Link>
          {isAuthenticated && (
            <Link to="/backlog" {...getLinkProps('/backlog')}>
              My Backlog ({entries.length})
            </Link>
          )}
          {isAdmin() && (
            <Link to="/admin" {...getLinkProps('/admin')}>Admin</Link>
          )}
          <Link to="/about" {...getLinkProps('/about')}>About</Link>
        </nav>

        <div className="auth-section">
          {isAuthenticated ? (
            <div className="user-info">
              <span className="username">👤 {user.username}</span>
              {isAdmin() && <span className="role-badge">Admin</span>}
              <button onClick={handleLogout} className="btn btn-secondary">
                Logout
              </button>
            </div>
          ) : (
            <div className="user-info">
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="btn btn-primary">Register</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;