/**
 * Form validators — pure functions.
 * Chunk 1 establishes the pattern; later chunks reuse these for real forms.
 */

export function isRequired(value) {
  return value !== null && value !== undefined && String(value).trim() !== '';
}

export function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPassword(password) {
  return typeof password === 'string' && password.length >= 6;
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  if (!isRequired(email)) errors.email = 'Email is required.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  if (!isRequired(password)) errors.password = 'Password is required.';
  else if (!isValidPassword(password)) errors.password = 'Password must be at least 6 characters.';
  return errors;
}

export function validateSignupForm({ name, email, password, confirmPassword }) {
  const errors = {};
  if (!isRequired(name)) errors.name = 'Full name is required.';
  if (!isRequired(email)) errors.email = 'Email is required.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  if (!isRequired(password)) errors.password = 'Password is required.';
  else if (!isValidPassword(password)) errors.password = 'Password must be at least 6 characters.';
  if (confirmPassword !== undefined && password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors || {}).length > 0;
}
