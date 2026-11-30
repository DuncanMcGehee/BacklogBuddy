// Each function returns an error message, or an empty string if the value is valid

export function validateUsername(username) {
  if (!username) {
    return 'Username is required';
  }
  if (username.length < 3 || username.length > 20) {
    return 'Username must be 3 to 20 characters';
  }
  // Limiting characters also keeps markup like <script> out of usernames (XSS)
  if (!/^[A-Za-z0-9_]+$/.test(username)) {
    return 'Username can only contain letters, numbers, and underscores';
  }
  return '';
}

export function validatePassword(password) {
  if (!password) {
    return 'Password is required';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include at least one letter and one number';
  }
  return '';
}