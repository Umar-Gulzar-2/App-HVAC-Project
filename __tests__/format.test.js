import {
  formatDate,
  formatInitials,
  formatCount,
  pluralize,
  truncate,
  formatRelativeDay,
} from '../utils/format';

describe('format helpers', () => {
  it('formats a Date as a short US date', () => {
    expect(formatDate(new Date(2026, 10, 17))).toBe('Nov 17, 2026');
  });

  it('returns an em dash for missing dates', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDate(undefined)).toBe('—');
  });

  it('passes through string dates unchanged', () => {
    expect(formatDate('Nov 12, 2026')).toBe('Nov 12, 2026');
  });

  it('builds initials from a full name', () => {
    expect(formatInitials('Marcus Thompson')).toBe('MT');
    expect(formatInitials('James Rivera')).toBe('JR');
    expect(formatInitials('Madonna')).toBe('MA');
  });

  it('formats counts with thousands separators', () => {
    expect(formatCount(1234)).toBe('1,234');
    expect(formatCount(0)).toBe('0');
  });

  it('pluralizes correctly at 0, 1 and many', () => {
    // n = 1 is where fixed plurals break, and n = 0 is where copy like
    // "0 site" reads wrong, so all three are pinned.
    expect(pluralize(0, 'project')).toBe('0 projects');
    expect(pluralize(1, 'project')).toBe('1 project');
    expect(pluralize(3, 'project')).toBe('3 projects');
    expect(pluralize(2, 'case', 'cases')).toBe('2 cases');
    expect(pluralize(1, 'site')).toBe('1 site');
  });

  it('truncates long text with an ellipsis', () => {
    expect(truncate('short', 80)).toBe('short');
    expect(truncate('a'.repeat(100), 10)).toBe('a'.repeat(9) + '…');
  });
});

describe('formatRelativeDay', () => {
  /**
   * Builds a local "Mon D, YYYY" string — the same shape the app's records use.
   * ISO strings would parse as UTC midnight and shift a day in US time zones.
   */
  const daysAgo = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  it('names the near days in words', () => {
    expect(formatRelativeDay(daysAgo(0))).toBe('today');
    expect(formatRelativeDay(daysAgo(1))).toBe('yesterday');
  });

  it('counts days up to a week', () => {
    expect(formatRelativeDay(daysAgo(3))).toBe('3 days ago');
    expect(formatRelativeDay(daysAgo(6))).toBe('6 days ago');
  });

  it('rolls up into weeks and months', () => {
    expect(formatRelativeDay(daysAgo(7))).toBe('1 week ago');
    expect(formatRelativeDay(daysAgo(20))).toBe('2 weeks ago');
    expect(formatRelativeDay(daysAgo(45))).toBe('1 month ago');
    expect(formatRelativeDay(daysAgo(95))).toBe('3 months ago');
  });

  it('falls back to a plain date past a year', () => {
    expect(formatRelativeDay(daysAgo(400))).toBe(formatDate(daysAgo(400)));
  });

  it('returns an empty string for missing or unparseable input', () => {
    expect(formatRelativeDay(null)).toBe('');
    expect(formatRelativeDay(undefined)).toBe('');
    expect(formatRelativeDay('')).toBe('');
    expect(formatRelativeDay('not a date')).toBe('');
  });

  it('accepts a Date object as well as a string', () => {
    const d = new Date();
    d.setDate(d.getDate() - 2);
    expect(formatRelativeDay(d)).toBe('2 days ago');
  });
});
