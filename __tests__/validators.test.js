import {
  isRequired,
  isValidEmail,
  isValidPassword,
  validateLoginForm,
  validateSignupForm,
  hasErrors,
} from '../utils/validators';

describe('validators', () => {
  it('checks required values', () => {
    expect(isRequired('x')).toBe(true);
    expect(isRequired('')).toBe(false);
    expect(isRequired('   ')).toBe(false);
    expect(isRequired(null)).toBe(false);
  });

  it('validates email addresses', () => {
    expect(isValidEmail('tech@company.com')).toBe(true);
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });

  it('requires passwords of at least 6 characters', () => {
    expect(isValidPassword('abcdef')).toBe(true);
    expect(isValidPassword('abc')).toBe(false);
  });

  it('validates the login form', () => {
    expect(validateLoginForm({ email: 'a@b.com', password: 'secret1' })).toEqual({});
    const errors = validateLoginForm({ email: 'bad', password: 'x' });
    expect(errors.email).toBeTruthy();
    expect(errors.password).toBeTruthy();
    expect(hasErrors(errors)).toBe(true);
    expect(hasErrors({})).toBe(false);
  });

  it('validates the signup form including password match', () => {
    const ok = validateSignupForm({
      name: 'Marcus Thompson',
      email: 'marcus@company.com',
      password: 'secret1',
      confirmPassword: 'secret1',
    });
    expect(ok).toEqual({});

    const mismatch = validateSignupForm({
      name: 'Marcus Thompson',
      email: 'marcus@company.com',
      password: 'secret1',
      confirmPassword: 'different',
    });
    expect(mismatch.confirmPassword).toBeTruthy();
  });
});
