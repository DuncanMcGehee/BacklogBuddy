import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  createToken,
  decodeToken,
  isTokenExpired,
  getStoredToken,
  saveToken,
  clearToken,
  loadUsers,
  saveUsers,
  generateSalt,
  hashPassword
} from '../utils/auth';

const AuthContext = createContext(null);

// On page load, restore the user from the stored token if it is still valid
function restoreSession() {
  const token = getStoredToken();
  if (!token) {
    return null;
  }

  const payload = decodeToken(token);
  if (!payload || isTokenExpired(payload)) {
    clearToken();
    return null;
  }

  return { username: payload.username, role: payload.role, exp: payload.exp };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(restoreSession);
  // A short message shown under the header: { type: 'success' | 'error', text }
  const [notice, setNotice] = useState(null);

  const dismissNotice = useCallback(() => setNotice(null), []);

  // Log the user out automatically when their token expires
  useEffect(() => {
    if (!user) {
      return;
    }

    const msUntilExpiry = user.exp * 1000 - Date.now();
    const timer = setTimeout(() => {
      clearToken();
      setUser(null);
      setNotice({ type: 'error', text: 'Your session expired. Please log in again.' });
    }, Math.max(msUntilExpiry, 0));

    return () => clearTimeout(timer);
  }, [user]);

  // Creates a token for the account, stores it, and updates the user state
  const startSession = (account) => {
    const token = createToken(account);
    saveToken(token);
    const payload = decodeToken(token);
    setUser({ username: payload.username, role: payload.role, exp: payload.exp });
  };

  const register = async (username, password, role = 'regular') => {
    const users = loadUsers();
    const taken = users.some(
      existing => existing.username.toLowerCase() === username.toLowerCase()
    );

    if (taken) {
      throw new Error('That username is already taken');
    }

    // Only the two known roles are allowed
    const safeRole = role === 'admin' ? 'admin' : 'regular';
    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);

    saveUsers([...users, { username, role: safeRole, salt, passwordHash }]);
    startSession({ username, role: safeRole });
    setNotice({ type: 'success', text: `Account created. Welcome, ${username}!` });
  };

  const login = async (username, password) => {
    const account = loadUsers().find(
      existing => existing.username.toLowerCase() === username.toLowerCase()
    );

    // Unknown users and wrong passwords get the same message so the form
    // does not reveal which usernames exist
    const failure = new Error('Invalid username or password');

    if (!account) {
      throw failure;
    }

    const attemptedHash = await hashPassword(password, account.salt);
    if (attemptedHash !== account.passwordHash) {
      throw failure;
    }

    startSession(account);
    setNotice({ type: 'success', text: `Welcome back, ${account.username}!` });
  };

  const logout = () => {
    clearToken();
    setUser(null);
    setNotice({ type: 'success', text: 'You have been logged out.' });
  };

  const isAuthenticated = user !== null;

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAdmin,
        register,
        login,
        logout,
        notice,
        dismissNotice
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}