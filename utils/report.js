import { pluralize } from './format';
import { Platform, Share } from 'react-native';

/**
 * EPA Section 608 inspection report builder.
 *
 * Structure follows what an owner/operator must be able to produce for a
 * covered appliance (40 CFR Part 82, Subpart F — §82.157(l) and §82.166(k)):
 *   • identity and location of the appliance
 *   • date and type of maintenance, service, repair, or disposal
 *   • quantity and type of refrigerant added
 *   • technician who performed the work
 *   • leak inspection and verification test documentation
 *   • records retained at least three years
 *
 * TWO REPORT SHAPES, ONE SET OF BUILDING BLOCKS
 *   buildCompanyEpaReport — every site in the business in one document. This is
 *       what the administrator downloads, from the one export button on the
 *       Service history screen. An inspector asks a business for its records,
 *       appliance by appliance, not site by site, so one document that covers
 *       the whole company is the thing worth handing over.
 *   buildEpaReport — the same blocks for a single site. Nothing in the UI calls
 *       it today; it stays because Chunk 9 (reports and exports) needs a
 *       per-site export and the content is already tested here.
 *
 * Both are assembled from the same siteIdentity / applianceRegister /
 * serviceLog / refrigerantTotals helpers, so a fix to the compliance wording
 * lands in both reports at once instead of drifting apart.
 *
 * IMPORTANT — this app does NOT calculate leak rates, apply regulatory
 * thresholds, or certify compliance. The completeness section lists the
 * fields this app does not capture so the administrator completes them
 * manually before an inspection. Nothing here invents a rule.
 *
 * Official references:
 *   https://www.epa.gov/section608/recordkeeping-and-reporting-requirements-stationary-refrigeration
 *   https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F
 */

const EPA_RECORDKEEPING_URL =
  'https://www.epa.gov/section608/recordkeeping-and-reporting-requirements-stationary-refrigeration';
const CFR_SUBPART_F_URL =
  'https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F';

const WIDTH = 78;
const RULE = '='.repeat(WIDTH);
const THIN = '-'.repeat(WIDTH);

/**
 * A site can be permanently deleted from the catalog while its service log is
 * retained. The address and contact leave with the catalog entry, so the report
 * says that plainly instead of printing a bare dash an inspector would have to
 * ask about.
 */
const REMOVED_NOTE = 'Not on file — site removed from catalog';

/** Right-pad a label so values line up in a monospaced printout. */
function field(label, value) {
  const text = value === undefined || value === null || value === '' ? '—' : String(value);
  return `${label.padEnd(22, ' ')}${text}`;
}

function sectionHeading(n, title) {
  return [THIN, `SECTION ${n} — ${title}`, THIN].join('\n');
}

/**
 * A site heading inside the company report: title with a rule UNDER it only.
 * The section heading above already drew the rule, so drawing one on both
 * sides printed two identical dash lines back to back.
 */
function siteHeading(title) {
  return ['', title, THIN, ''].join('\n');
}

/** Wrap long prose to a fixed column so the printed report stays readable. */
function wrap(text, width = WIDTH - 8) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  words.forEach((word) => {
    if (!line.length) {
      line = word;
    } else if (line.length + word.length + 1 <= width) {
      line += ` ${word}`;
    } else {
      lines.push(line);
      line = word;
    }
  });
  if (line.length) lines.push(line);
  return lines.length ? lines : ['—'];
}

function indentBlock(lines, prefix = '        ') {
  return lines.map((l) => `${prefix}${l}`).join('\n');
}

const usDate = (t) =>
  new Date(t).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

/** Parse "Nov 12, 2026" style dates; returns NaN-safe timestamp. */
export function recordTime(dateString) {
  const t = Date.parse(dateString);
  return Number.isNaN(t) ? 0 : t;
}

/** Newest first — the order an inspector reads a service log in. */
export function sortRecordsNewestFirst(records) {
  return [...records].sort((a, b) => recordTime(b.date) - recordTime(a.date));
}

/** Oldest first. */
export function sortRecordsOldestFirst(records) {
  return [...records].sort((a, b) => recordTime(a.date) - recordTime(b.date));
}

/** Pull the numeric pounds out of "2.4 lbs R-410A" / "0 lbs" style values. */
export function parsePounds(value) {
  const match = String(value || '').match(/-?\d+(\.\d+)?/);
  return match ? parseFloat(match[0]) : 0;
}

/**
 * All units belonging to one project.
 */
export function unitsForProject(units, projectId) {
  return units.filter((u) => u.projectId === projectId);
}

/**
 * All service records belonging to one project, joined through its units.
 * Records carry a unit ID string, so the join goes unit → record.
 */
export function recordsForProject(records, projectUnits) {
  const ids = new Set(projectUnits.map((u) => u.unitId));
  return records.filter((r) => ids.has(r.unitId));
}

/** Records for a single unit — every entry, including its commissioning. */
export function recordsForUnit(records, unit) {
  return records.filter((r) => r.unitId === unit.unitId);
}

/**
 * The entry the install flow writes when an appliance is first registered.
 *
 * Commissioning is part of an appliance's history — a technician went to the
 * site and did work, and the app now records it — but it is NOT a servicing
 * event, and the difference matters in exactly one place: the EPA report. A
 * document that answers "when was this appliance last serviced?" must not
 * answer with the day it was installed, or an appliance that has only been
 * commissioned would claim a service date it does not have. That is the same
 * failure as a stored `lastService` that nothing rewrote, arriving by a
 * different route.
 *
 * So the app counts visits (every entry) and the report counts service records
 * (everything but this one). Both numbers are true; they answer different
 * questions. The report already prints the install date in its appliance
 * register, so excluding commissioning from the service log loses nothing.
 */
export const INSTALL_RECORD_TYPE = 'Installation';

/** True for a log entry that records servicing rather than commissioning. */
export function isServiceRecord(record) {
  return record?.type !== INSTALL_RECORD_TYPE;
}

/** Only the servicing entries for one unit. */
export function serviceRecordsFor(records, unit) {
  return recordsForUnit(records, unit).filter(isServiceRecord);
}

/** Only the servicing entries among a set of records. */
export function serviceRecords(records) {
  return (records || []).filter(isServiceRecord);
}

/**
 * The most recent SERVICING visit on one appliance, derived from its own records.
 *
 * This used to be a stored `lastService` string on the unit, and it lied: one
 * seeded appliance claimed a service date while having no service records at all,
 * and that date printed straight into the EPA report an owner hands an inspector.
 * A stored copy can only drift, because logging a visit does not rewrite the unit
 * row. Derived, it is right by construction, and every screen that answers "when
 * was this last serviced?" reads the same function.
 *
 * Commissioning is excluded on purpose — see INSTALL_RECORD_TYPE. An appliance
 * that has only been installed has never been serviced, and this returns '—'
 * for it rather than its install date.
 */
export function lastServiceFor(records, unit) {
  const list = sortRecordsNewestFirst(serviceRecordsFor(records, unit));
  return list.length ? list[0].date : '—';
}

/** How many servicing visits one unit has had — commissioning excluded. */
export function serviceCountFor(records, unit) {
  return serviceRecordsFor(records, unit).length;
}

/**
 * The newest entry of ANY kind for one unit — what the app shows as "last
 * visit". For an appliance that has only been commissioned this is its install
 * date, which is the honest answer to "when was anyone last at this machine?"
 * and is never shown as a service date.
 */
export function lastVisitFor(records, unit) {
  const list = sortRecordsNewestFirst(recordsForUnit(records, unit));
  return list.length ? list[0].date : '—';
}

/** How many log entries of any kind one unit has — commissioning included. */
export function visitCountFor(records, unit) {
  return recordsForUnit(records, unit).length;
}

/**
 * The "refrigerant added" clause for one log entry — or nothing at all when the
 * entry has no quantity to state.
 *
 * Three surfaces print an entry's author and quantity (the appliance timeline,
 * the technician's record list and the administrator's history), and a
 * commissioning entry has no quantity: the factory charge ships with the unit and
 * lives on the appliance record. Rendering the placeholder there produced
 * "Refrigerant added: —", which reads like a value somebody forgot to fill in.
 * One helper keeps the three screens from each inventing their own rule.
 */
export function refrigerantAddedClause(record) {
  const value = record?.refrigerantAdded;
  return value && value !== '—' ? ` · Refrigerant added: ${value}` : '';
}

function siteNumbers(units, records) {
  const sortedUnits = [...units].sort((a, b) => a.unitId.localeCompare(b.unitId));
  /**
   * EVERY number and every line in both reports derives from this one list, so
   * excluding commissioning here — rather than in each block — is what keeps the
   * period covered, the record counts, the service log and the refrigerant
   * totals telling the same story. Filter it in the blocks instead and the
   * header would say "8 service records" over a log that prints 4.
   */
  const sortedRecords = sortRecordsNewestFirst(serviceRecords(records));
  const times = sortedRecords.map((r) => recordTime(r.date)).filter(Boolean);
  return {
    sortedUnits,
    sortedRecords,
    times,
    periodStart: times.length ? usDate(Math.min(...times)) : '—',
    periodEnd: times.length ? usDate(Math.max(...times)) : '—',
    totalAdded: sortedRecords.reduce((sum, r) => sum + parsePounds(r.refrigerantAdded), 0),
  };
}

/* ================================================================== */
/* Report blocks — shared by the single-site and company-wide reports  */
/* ================================================================== */

/** Document header: who is producing this, when, and over what scope. */
function headerLines({ company, preparedBy, now, scope }) {
  return [
    RULE,
    'EPA SECTION 608 — SERVICE RECORD INSPECTION REPORT',
    RULE,
    field('Company:', company.name),
    field('Business address:', company.address),
    field('Phone:', company.phone),
    field('Email:', company.email),
    field('EIN / Tax ID:', company.ein),
    field('Company EPA certs:', company.epaCertifications),
    field('Report generated:', now.toLocaleString('en-US')),
    field(
      'Prepared by:',
      preparedBy ? `${preparedBy} (Owner / Administrator)` : 'Owner / Administrator'
    ),
    field('Report scope:', scope),
    '',
  ];
}

/**
 * Site identity, status, and the period its log covers.
 *
 * `prefix` indents the whole block. The single-site report leaves it flush
 * because the fields sit directly under a section heading; the company report
 * indents by two so they read as belonging to the site block above them.
 */
function siteIdentityLines(project, s, prefix = '') {
  return [
    field('Project name:', project.name),
    field('Site address:', project.address || (project.removed ? REMOVED_NOTE : '')),
    field(
      'Site contact:',
      project.contactName || project.contact || (project.removed ? REMOVED_NOTE : '')
    ),
    field(
      'Project status:',
      project.removed
        ? 'Removed from catalog — service records retained'
        : project.status === 'active'
          ? 'Active'
          : 'Inactive'
    ),
    field('Appliances on site:', s.sortedUnits.length),
    field('Service records:', s.sortedRecords.length),
    field('Period covered:', s.times.length ? `${s.periodStart} to ${s.periodEnd}` : 'No records yet'),
    '',
  ].map((line) => (line ? `${prefix}${line}` : line));
}

/** Every appliance at the site, with the identity fields an inspector asks for. */
function applianceRegisterLines(s) {
  if (!s.sortedUnits.length) {
    return ['No appliances are registered at this site yet.'];
  }
  const lines = [];
  s.sortedUnits.forEach((u, i) => {
    lines.push(`  ${i + 1}. ${u.unitId}  —  ${u.manufacturer} ${u.model}`);
    lines.push(`       ${field('Equipment type:', u.equipmentType).trim()}`);
    lines.push(`       ${field('Serial number:', u.serialNumber).trim()}`);
    lines.push(`       ${field('Refrigerant:', u.refrigerant).trim()}`);
    lines.push(`       ${field('Full charge:', u.fullCharge).trim()}`);
    lines.push(`       ${field('Install date:', u.installDate).trim()}`);
    lines.push(`       ${field('Last service:', lastServiceFor(s.sortedRecords, u)).trim()}`);
    lines.push(`       ${field('Unit status:', u.status === 'active' ? 'Active' : 'Inactive').trim()}`);
    lines.push('');
  });
  return lines;
}

/** The service log, newest first, grouped under the appliance it belongs to. */
function serviceLogLines(project, s) {
  if (!s.sortedUnits.length) {
    return ['Nothing to report.', ''];
  }
  const lines = [];
  s.sortedUnits.forEach((u) => {
    const unitRecords = sortRecordsNewestFirst(recordsForUnit(s.sortedRecords, u));
    lines.push(`  APPLIANCE ${u.unitId} — ${u.manufacturer} ${u.model} (Serial ${u.serialNumber})`);
    lines.push(
      `  Location: ${project.address ? `${project.name}, ${project.address}` : project.name}`
    );
    lines.push(`  Refrigerant: ${u.refrigerant} · Full charge: ${u.fullCharge}`);
    if (!unitRecords.length) {
      lines.push('  No service records on file for this appliance.');
      lines.push('');
      return;
    }
    unitRecords.forEach((r, i) => {
      lines.push('');
      lines.push(`  [${i + 1}] ${r.date} — ${r.type}`);
      lines.push(`      ${field('Technician:', r.technician).trim()}`);
      lines.push(`      ${field('Refrigerant added:', r.refrigerantAdded).trim()}`);
      lines.push('      Work performed:');
      lines.push(indentBlock(wrap(r.workPerformed), '        '));
      if (r.notes) {
        lines.push('      Notes:');
        lines.push(indentBlock(wrap(r.notes), '        '));
      }
      if (r.leakInfo) {
        lines.push('      Leak / repair:');
        lines.push(indentBlock(wrap(r.leakInfo), '        '));
      }
      if (r.testNotes) {
        lines.push('      Test notes:');
        lines.push(indentBlock(wrap(r.testNotes), '        '));
      }
    });
    lines.push('');
  });
  return lines;
}

const TOTAL_COLS = [18, 14, 10, 20];

/** Refrigerant added, tabulated per appliance with the site total underneath. */
function refrigerantTotalsLines(s) {
  const lines = [];
  lines.push(
    '  ' +
      ['Appliance ID', 'Refrigerant', 'Records', 'Total added (lbs)']
        .map((h, i) => h.padEnd(TOTAL_COLS[i]))
        .join('')
  );
  lines.push('  ' + '-'.repeat(WIDTH - 4));
  if (!s.sortedUnits.length) {
    lines.push('  No appliances registered.');
  } else {
    s.sortedUnits.forEach((u) => {
      const unitRecords = recordsForUnit(s.sortedRecords, u);
      const total = unitRecords.reduce((sum, r) => sum + parsePounds(r.refrigerantAdded), 0);
      lines.push(
        '  ' +
          [u.unitId, u.refrigerant, String(unitRecords.length), total ? total.toFixed(1) : '0.0']
            .map((cell, i) => cell.padEnd(TOTAL_COLS[i]))
            .join('')
      );
    });
  }
  lines.push('');
  // Branch the noun on the count. "across 1 records" reads like a bug on a
  // document somebody hands to a regulator.
  const n = s.sortedRecords.length;
  lines.push(
    `  Total added: ${s.totalAdded.toFixed(1)} lbs across ${n} ${n === 1 ? 'record' : 'records'}`
  );
  lines.push('');
  return lines;
}

/**
 * What this app does NOT capture. Listed for manual completion rather than
 * invented, because a compliance report that guesses is worse than one that
 * admits the gap.
 */
function completenessLines() {
  return [
    wrap(
      'The following items are part of the documentation an owner or operator must be able to produce for a covered appliance under 40 CFR Part 82, Subpart F. This app does not capture them yet, so they are NOT included above and must be completed by hand before an inspection.'
    ).join('\n'),
    '',
    '  [ ] Technician EPA Section 608 certification number and type for each visit',
    '  [ ] Leak inspection date, method used, and location of each leak found',
    '  [ ] Statement that all visible and accessible parts were inspected',
    '  [ ] Initial and follow-up verification test dates, types, and results',
    '  [ ] Full-charge change history (new value, date of change, method used)',
    '  [ ] Records of refrigerant recovered, and where it was sent',
    '',
    wrap(
      'This app does not calculate leak rates, does not apply regulatory thresholds or repair deadlines, and does not certify compliance. Confirm every requirement against the current official EPA text before relying on this report.'
    ).join('\n'),
    '',
  ];
}

function referencesLines() {
  return [
    field('  EPA recordkeeping:', EPA_RECORDKEEPING_URL),
    field('  40 CFR Pt 82 Sub F:', CFR_SUBPART_F_URL),
    indentBlock(
      wrap(
        'Service records must be kept for at least three years in electronic or paper form and be available for EPA inspection on request. The owner or operator — not the servicing contractor — is responsible for maintaining them.'
      ),
      '  '
    ),
    '',
    RULE,
    'END OF REPORT',
    RULE,
  ];
}

/* ================================================================== */
/* Report builders                                                     */
/* ================================================================== */

/**
 * Build the full, organized EPA inspection report for ONE project.
 *
 * @param {object} opts
 * @param {object} opts.company      company details (from the data store)
 * @param {object} opts.project      the project being inspected
 * @param {Array}  opts.units        units installed at this project
 * @param {Array}  opts.records      service records for those units
 * @param {string} opts.preparedBy   name of the administrator exporting
 * @param {Date}   opts.generatedAt  report timestamp
 * @returns {string} plain-text report
 */
export function buildEpaReport({ company, project, units, records, preparedBy, generatedAt }) {
  const now = generatedAt || new Date();
  const s = siteNumbers(units, records);

  const lines = [];
  lines.push(
    ...headerLines({
      company,
      preparedBy,
      now,
      scope: `Single project — ${project.name}`,
    })
  );

  lines.push(sectionHeading(1, 'PROJECT / APPLIANCE LOCATION'));
  lines.push(...siteIdentityLines(project, s));

  lines.push(sectionHeading(2, 'APPLIANCE REGISTER'));
  lines.push(...applianceRegisterLines(s));

  lines.push(sectionHeading(3, 'SERVICE LOG BY APPLIANCE (newest first)'));
  lines.push(...serviceLogLines(project, s));

  lines.push(sectionHeading(4, 'REFRIGERANT ADDED — TOTALS BY APPLIANCE'));
  lines.push(...refrigerantTotalsLines(s));

  lines.push(sectionHeading(5, 'RECORD COMPLETENESS — ADMINISTRATOR ACTION REQUIRED'));
  lines.push(...completenessLines());

  lines.push(sectionHeading(6, 'OFFICIAL REFERENCES AND RETENTION'));
  lines.push(...referencesLines());

  return lines.join('\n');
}

/**
 * Build ONE EPA inspection report covering EVERY site in the business.
 *
 * This is the report the administrator downloads — there is a single export
 * button, on the Service history screen, because an inspector asks a business
 * for its records rather than asking for them one site at a time.
 *
 * @param {object} opts
 * @param {object} opts.company     company details (from the data store)
 * @param {Array}  opts.sites       [{ project, units, records }] — every site,
 *                                  INCLUDING sites removed from the catalog,
 *                                  whose logs are retained by design
 * @param {string} opts.preparedBy  name of the administrator exporting
 * @param {Date}   opts.generatedAt report timestamp
 * @returns {string} plain-text report
 */
export function buildCompanyEpaReport({ company, sites, preparedBy, generatedAt }) {
  const now = generatedAt || new Date();

  /**
   * Sites are ordered by NAME, not by how recently they were worked. The
   * on-screen list puts the most recently serviced site first because that is
   * what an owner is looking for, but a printed report needs a STABLE order:
   * recency reshuffles every time a technician logs a visit, so two exports a
   * week apart would list the sites differently and be hard to compare. The
   * builder sorts rather than trusting the caller, so the document cannot drift
   * just because a screen forgot to.
   */
  const prepared = (sites || [])
    .map((site) => ({
      project: site.project,
      numbers: siteNumbers(site.units || [], site.records || []),
    }))
    .sort((a, b) => String(a.project.name).localeCompare(String(b.project.name)));

  const allRecords = prepared.flatMap((site) => site.numbers.sortedRecords);
  const allUnits = prepared.flatMap((site) => site.numbers.sortedUnits);
  const allTimes = allRecords.map((r) => recordTime(r.date)).filter(Boolean);
  const grandTotal = allRecords.reduce((sum, r) => sum + parsePounds(r.refrigerantAdded), 0);
  const removedCount = prepared.filter((site) => site.project.removed).length;

  const scopeParts = [
    `All sites — ${prepared.length} ${prepared.length === 1 ? 'project' : 'projects'}`,
    `${allUnits.length} ${allUnits.length === 1 ? 'appliance' : 'appliances'}`,
    `${allRecords.length} service ${allRecords.length === 1 ? 'record' : 'records'}`,
  ];
  if (removedCount) scopeParts.push(`${removedCount} removed from catalog, records retained`);

  const lines = [];
  lines.push(
    ...headerLines({ company, preparedBy, now, scope: scopeParts.join(' · ') })
  );
  lines.push(
    field(
      'Period covered:',
      allTimes.length
        ? `${usDate(Math.min(...allTimes))} to ${usDate(Math.max(...allTimes))}`
        : 'No records yet'
    )
  );
  lines.push('');

  // ---------- Section 1 — every site, tabulated ----------
  lines.push(sectionHeading(1, 'SITES COVERED'));
  if (!prepared.length) {
    lines.push('No projects are on file. Nothing to report.');
    lines.push('');
  } else {
    const SITE_COLS = [34, 12, 10, 18];
    lines.push(
      '  ' +
        ['Site', 'Appliances', 'Records', 'Added (lbs)']
          .map((h, i) => h.padEnd(SITE_COLS[i]))
          .join('')
    );
    lines.push('  ' + '-'.repeat(WIDTH - 4));
    prepared.forEach((site) => {
      const name = site.project.removed
        ? `${site.project.name} (removed)`
        : site.project.name;
      lines.push(
        '  ' +
          [
            name.length > SITE_COLS[0] - 2 ? `${name.slice(0, SITE_COLS[0] - 3)}…` : name,
            String(site.numbers.sortedUnits.length),
            String(site.numbers.sortedRecords.length),
            site.numbers.totalAdded.toFixed(1),
          ]
            .map((cell, i) => cell.padEnd(SITE_COLS[i]))
            .join('')
      );
    });
    lines.push('  ' + '-'.repeat(WIDTH - 4));
    lines.push(
      '  ' +
        [
          `TOTAL — ${pluralize(prepared.length, 'site')}`,
          String(allUnits.length),
          String(allRecords.length),
          grandTotal.toFixed(1),
        ]
          .map((cell, i) => cell.padEnd(SITE_COLS[i]))
          .join('')
    );
    lines.push('');
  }

  // ---------- Section 2 — the full record for each site ----------
  lines.push(sectionHeading(2, 'SITE DETAIL — APPLIANCES AND SERVICE LOGS'));
  if (!prepared.length) {
    lines.push('Nothing to report.');
    lines.push('');
  } else {
    prepared.forEach((site, i) => {
      const label = `SITE ${i + 1} OF ${prepared.length} — ${site.project.name.toUpperCase()}`;
      lines.push(siteHeading(label));
      lines.push('  Location and status');
      lines.push(...siteIdentityLines(site.project, site.numbers, '  '));
      lines.push('  Appliance register');
      lines.push(...applianceRegisterLines(site.numbers));
      lines.push('  Service log by appliance (newest first)');
      lines.push(...serviceLogLines(site.project, site.numbers));
      lines.push('  Refrigerant added — totals by appliance');
      lines.push(...refrigerantTotalsLines(site.numbers));
    });
  }

  // ---------- Section 3 — completeness ----------
  lines.push(sectionHeading(3, 'RECORD COMPLETENESS — ADMINISTRATOR ACTION REQUIRED'));
  lines.push(...completenessLines());

  // ---------- Section 4 — references ----------
  lines.push(sectionHeading(4, 'OFFICIAL REFERENCES AND RETENTION'));
  lines.push(...referencesLines());

  return lines.join('\n');
}

/**
 * Machine-readable companion: the same service log as CSV.
 */
export function buildRecordsCsv(project, units, records) {
  const header = [
    'Date',
    'Project',
    'Site Address',
    'Unit ID',
    'Manufacturer',
    'Model',
    'Serial Number',
    'Refrigerant',
    'Full Charge',
    'Service Type',
    'Technician',
    'Refrigerant Added',
    'Work Performed',
    'Notes',
  ];

  const unitById = new Map(units.map((u) => [u.unitId, u]));
  const rows = sortRecordsNewestFirst(records).map((r) => {
    const u = unitById.get(r.unitId) || {};
    return [
      r.date,
      project.name,
      project.address,
      r.unitId,
      u.manufacturer,
      u.model,
      u.serialNumber,
      u.refrigerant,
      u.fullCharge,
      r.type,
      r.technician,
      r.refrigerantAdded,
      r.workPerformed,
      r.notes,
    ];
  });

  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
}

function csvCell(value) {
  const text = value === undefined || value === null ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** A filesystem-safe file name. */
export function reportFileName(prefix, extension) {
  const stamp = new Date().toISOString().slice(0, 10);
  const slug = String(prefix || 'report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `hvac-comply-${slug}-${stamp}.${extension}`;
}

/**
 * Deliver the report to the administrator.
 *
 * Web  → a real file download (browser preview / desktop).
 * Native → the OS share sheet, so it can be saved to Files, emailed, or
 *          printed without adding any paid or extra dependency.
 *
 * @returns {Promise<'downloaded'|'shared'>}
 */
export async function deliverReport(text, fileName, title) {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    // Release the object URL after the click is handled.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
  }

  await Share.share({ title: title || fileName, message: text });
  return 'shared';
}
