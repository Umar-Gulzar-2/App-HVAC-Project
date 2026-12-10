/**
 * Small formatting helpers — pure functions, easy to test.
 * Used across screens for consistent display.
 */

export function formatDate(dateValue) {
  if (!dateValue) return '—';
  if (typeof dateValue === 'string') return dateValue;
  if (dateValue instanceof Date) {
    return dateValue.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return String(dateValue);
}

export function formatInitials(name) {
  if (!name || typeof name !== 'string') return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatCount(count) {
  if (count === null || count === undefined) return '0';
  return Number(count).toLocaleString('en-US');
}

export function pluralize(count, singular, plural) {
  const n = Number(count) || 0;
  return n === 1 ? `${n} ${singular}` : `${n} ${plural || `${singular}s`}`;
}

export function truncate(text, maxLength = 80) {
  if (!text || typeof text !== 'string') return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1)}…`;
}

const DAY_MS = 86400000;

/**
 * formatRelativeDay — how long ago, in words.
 *
 * "Nov 4, 2026" makes an administrator count days in their head. "3 days ago"
 * answers the actual question on a people screen: who is idle right now?
 * Returns an empty string for missing input so callers can branch cleanly.
 */
export function formatRelativeDay(dateValue) {
  const date = toDayNumber(dateValue);
  if (date === null) return '';

  const today = toDayNumber(new Date());
  if (today === null) return '';

  const diffDays = Math.round(today - date); // DST can make day numbers fractional

  if (diffDays <= 0) return 'today';
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 31) {
    const weeks = Math.floor(diffDays / 7);
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return months <= 1 ? '1 month ago' : `${months} months ago`;
  }
  return formatDate(dateValue);
}

/**
 * toDayNumber — midnight-normalised day index for a Date, an ISO date
 * string, or a plain "Nov 4, 2026" string. Null when unparseable, so a
 * malformed record can never crash a list render.
 */
function toDayNumber(dateValue) {
  if (!dateValue) return null;
  const d = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY_MS;
}
