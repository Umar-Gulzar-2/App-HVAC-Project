/**
 * Resolving the signed-in person to their record in the technician roster.
 *
 * WHY THIS EXISTS AS ONE FUNCTION
 * The auth session and the administrator's roster are two records for the same
 * person, and in the seed data they do not even share an id: the signed-in
 * technician is `user_tech_001` while the roster entry the administrator edits is
 * `tech_001`. Looking a technician up by `user.id` therefore returns undefined, and
 * a screen that did that would silently render nothing — or worse, save to an id
 * that does not exist.
 *
 * Email is the reliable key because it is what the administrator typed for that
 * account and what the person signs in with; name is the fallback for a session
 * whose email was changed or is missing. Both are compared trimmed and lowercased
 * so casing and stray spaces cannot break the match.
 *
 * Chunk 2 removes the need for this: once Firebase Auth is wired, the auth uid
 * will BE the technician document id. Until then every screen that writes to the
 * logged-in technician's record resolves through here, so the rule lives in one
 * place instead of being re-derived per screen.
 */

const key = (value) => String(value || '').trim().toLowerCase();

/** The roster record for the signed-in user, or null when there is none. */
export function findTechnicianRecord(technicians, user) {
  if (!user || !Array.isArray(technicians)) return null;
  return (
    technicians.find((t) => key(t.email) && key(t.email) === key(user.email)) ||
    technicians.find((t) => key(t.name) === key(user.name)) ||
    null
  );
}

/**
 * Who to attribute a service record to.
 *
 * The display name is what the log, the timeline and the EPA report print; the id
 * is what makes "this technician's work" a direct filter later. When the roster
 * entry is gone — the administrator deleted the account while the technician was
 * still signed in — the session still supplies both, so a visit is never logged
 * as performed by nobody.
 */
export function technicianAttribution(technicians, user) {
  const record = findTechnicianRecord(technicians, user);
  return {
    name: record?.name || user?.name || '',
    id: record?.id || user?.id || '',
  };
}
