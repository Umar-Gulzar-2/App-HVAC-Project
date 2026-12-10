/**
 * The visual cue for each record type: a glyph and a tile colour.
 *
 * Material 3 asks a leading icon to be "a quick visual cue that relates to the
 * item's label text, helping people scan the list". Wherever a log entry appears
 * as a row — the Records feed, the resume teaser on Home — the same type must
 * look the same, or the cue stops being a cue. Two screens inventing two maps is
 * how a design drifts, so the map lives here and nowhere else.
 *
 * Red stays reserved for danger states and never marks an ordinary record type;
 * an unknown type degrades to a neutral document rather than inventing a
 * severity.
 */
export const RECORD_TYPE_STYLE = {
  Repair: { icon: 'construct-outline', tone: 'amber' },
  Maintenance: { icon: 'settings-outline', tone: 'green' },
  'Refrigerant Service': { icon: 'snow-outline', tone: 'teal' },
  Replacement: { icon: 'swap-horizontal-outline', tone: 'violet' },
  Installation: { icon: 'build-outline', tone: 'navy' },
};

export const RECORD_TYPE_FALLBACK = { icon: 'document-text-outline', tone: 'slate' };

/** The cue for one record, known type or not. */
export function recordTypeStyle(type) {
  return RECORD_TYPE_STYLE[type] || RECORD_TYPE_FALLBACK;
}
