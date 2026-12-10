/**
 * EPA report builder tests.
 *
 * These guard two things that matter for a compliance report:
 *  1. it is organized the way an inspector reads it (site → appliances →
 *     service log, newest first, with refrigerant totals), and
 *  2. it never claims more than the app can prove — the fields this app
 *     does not capture are listed for manual completion, and no leak rate,
 *     threshold, or compliance verdict is invented.
 */
import {
  buildCompanyEpaReport,
  buildEpaReport,
  buildRecordsCsv,
  parsePounds,
  lastServiceFor,
  recordsForProject,
  recordsForUnit,
  refrigerantAddedClause,
  serviceCountFor,
  serviceRecords,
  serviceRecordsFor,
  reportFileName,
  sortRecordsNewestFirst,
  sortRecordsOldestFirst,
  unitsForProject,
} from '../utils/report';
import {
  MOCK_COMPANY,
  MOCK_PROJECTS,
  MOCK_UNITS,
  MOCK_SERVICE_RECORDS,
} from '../constants/mockData';

const project = MOCK_PROJECTS[0];
const units = unitsForProject(MOCK_UNITS, project.id);
const records = recordsForProject(MOCK_SERVICE_RECORDS, units);

describe('report data helpers', () => {
  it('selects only the units that belong to the project', () => {
    expect(units.length).toBe(2);
    expect(units.every((u) => u.projectId === project.id)).toBe(true);
  });

  it('joins records to a project through its units', () => {
    /**
     * A site's log now holds its service visits AND the commissioning entry the
     * install flow writes per appliance. The join is unchanged — through the
     * unit's assigned ID — but callers have to say which of the two they mean,
     * so both are asserted here.
     */
    expect(records.map((r) => r.id).sort()).toEqual([
      'inst_001',
      'inst_002',
      'svc_001',
      'svc_002',
    ]);
    expect(serviceRecords(records).map((r) => r.id).sort()).toEqual(['svc_001', 'svc_002']);
  });

  it('returns the records of one unit, and its service records alone', () => {
    const first = recordsForUnit(MOCK_SERVICE_RECORDS, MOCK_UNITS[0]);
    expect(first.map((r) => r.id).sort()).toEqual(['inst_001', 'svc_001', 'svc_002']);
    expect(serviceRecordsFor(MOCK_SERVICE_RECORDS, MOCK_UNITS[0]).map((r) => r.id).sort()).toEqual([
      'svc_001',
      'svc_002',
    ]);
    // The appliance that has only been commissioned has a history entry and no
    // service record — the distinction the EPA report depends on.
    const second = MOCK_UNITS[1];
    expect(recordsForUnit(MOCK_SERVICE_RECORDS, second).map((r) => r.id)).toEqual(['inst_002']);
    expect(serviceRecordsFor(MOCK_SERVICE_RECORDS, second)).toEqual([]);
  });

  it('states a refrigerant quantity only when the entry has one', () => {
    // Three screens print this clause; the commissioning entry has no quantity,
    // and "Refrigerant added: —" reads like a value somebody forgot to fill in.
    expect(refrigerantAddedClause({ refrigerantAdded: '2.4 lbs R-410A' })).toBe(
      ' · Refrigerant added: 2.4 lbs R-410A'
    );
    expect(refrigerantAddedClause({ refrigerantAdded: '0 lbs' })).toBe(' · Refrigerant added: 0 lbs');
    expect(refrigerantAddedClause({ refrigerantAdded: '—' })).toBe('');
    expect(refrigerantAddedClause({})).toBe('');
    expect(refrigerantAddedClause(undefined)).toBe('');
  });

  it('keeps a commissioning entry out of the refrigerant totals', () => {
    // The factory charge ships with the unit; parsePounds('—') is 0, so an
    // installation can never inflate what a site is reported to have added.
    const install = MOCK_SERVICE_RECORDS.find((r) => r.id === 'inst_001');
    expect(install.type).toBe('Installation');
    expect(parsePounds(install.refrigerantAdded)).toBe(0);
  });

  it('parses pounds out of a refrigerant string', () => {
    expect(parsePounds('2.4 lbs R-410A')).toBe(2.4);
    expect(parsePounds('0 lbs')).toBe(0);
    expect(parsePounds('')).toBe(0);
    expect(parsePounds(undefined)).toBe(0);
  });

  it('sorts newest first and oldest first', () => {
    const newest = sortRecordsNewestFirst(records).map((r) => r.id);
    const oldest = sortRecordsOldestFirst(records).map((r) => r.id);
    expect(newest).toEqual(['svc_001', 'svc_002', 'inst_002', 'inst_001']);
    expect(oldest).toEqual(['inst_001', 'inst_002', 'svc_002', 'svc_001']);
  });

  it('builds a filesystem-safe file name', () => {
    const name = reportFileName('Riverside Office Tower', 'txt');
    expect(name).toMatch(/^hvac-comply-riverside-office-tower-\d{4}-\d{2}-\d{2}\.txt$/);
  });
});

describe('EPA inspection report', () => {
  const report = buildEpaReport({
    company: MOCK_COMPANY,
    project,
    units,
    records,
    preparedBy: 'Michael Torres',
    generatedAt: new Date('2026-11-17T09:00:00'),
  });

  it('identifies the company and the site', () => {
    expect(report).toContain('EPA SECTION 608');
    expect(report).toContain(MOCK_COMPANY.name);
    expect(report).toContain(project.name);
    expect(report).toContain(project.address);
    expect(report).toContain('Michael Torres (Owner / Administrator)');
  });

  it('lists every appliance with the identity fields an inspector asks for', () => {
    units.forEach((u) => {
      expect(report).toContain(u.unitId);
      expect(report).toContain(u.serialNumber);
      expect(report).toContain(u.refrigerant);
      expect(report).toContain(u.fullCharge);
      expect(report).toContain(u.installDate);
    });
  });

  it('logs each service visit with date, type, technician, and refrigerant added', () => {
    /**
     * Every SERVICING visit appears in the log. Commissioning entries do not:
     * the report is about refrigerant handling during service, and it already
     * prints each appliance's install date in the register block, so excluding
     * them loses nothing and keeps "Period covered" describing service history
     * rather than the age of the equipment.
     */
    expect(records.length).toBe(4);
    expect(report).not.toContain('Installation');
    serviceRecords(records).forEach((r) => {
      expect(report).toContain(r.date);
      expect(report).toContain(r.type);
      expect(report).toContain(r.technician);
      expect(report).toContain(r.refrigerantAdded);
    });
  });

  it('totals refrigerant added per appliance and for the site', () => {
    expect(report).toContain('REFRIGERANT ADDED — TOTALS BY APPLIANCE');
    expect(report).toContain('2.4'); // 2.4 lbs added on svc_002, 0 lbs on svc_001
  });

  it('flags the fields this app does not capture instead of inventing them', () => {
    expect(report).toContain('ADMINISTRATOR ACTION REQUIRED');
    expect(report).toContain('certification number');
    expect(report).toContain('Leak inspection date, method used');
    expect(report).toContain('verification test');
    expect(report).toContain('does not calculate leak rates');
    expect(report).toContain('does not certify compliance');
  });

  it('cites the official EPA references and the retention rule', () => {
    expect(report).toContain(
      'https://www.epa.gov/section608/recordkeeping-and-reporting-requirements-stationary-refrigeration'
    );
    expect(report).toContain('https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F');
    expect(report).toContain('three years');
  });

  it('keeps all six sections in order', () => {
    const order = [
      'SECTION 1 —',
      'SECTION 2 —',
      'SECTION 3 —',
      'SECTION 4 —',
      'SECTION 5 —',
      'SECTION 6 —',
    ];
    let lastIndex = -1;
    order.forEach((heading) => {
      const index = report.indexOf(heading);
      expect(index).toBeGreaterThan(lastIndex);
      lastIndex = index;
    });
  });

  it('handles a site with no appliances without crashing', () => {
    const empty = buildEpaReport({
      company: MOCK_COMPANY,
      project: { ...project, name: 'Empty Site', address: '1 Nowhere Rd' },
      units: [],
      records: [],
      preparedBy: 'Michael Torres',
    });
    expect(empty).toContain('No appliances are registered at this site yet.');
    expect(empty).toContain('0.0 lbs across 0 records');
  });
});

describe('company-wide EPA report (the single export)', () => {
  /** Every site with its appliances and records, the way History builds it. */
  const sites = MOCK_PROJECTS.map((p) => {
    const siteUnits = unitsForProject(MOCK_UNITS, p.id);
    return { project: p, units: siteUnits, records: recordsForProject(MOCK_SERVICE_RECORDS, siteUnits) };
  });

  const report = buildCompanyEpaReport({
    company: MOCK_COMPANY,
    sites,
    preparedBy: 'Michael Torres',
    generatedAt: new Date('2026-11-17T09:00:00'),
  });

  const countOf = (needle) => report.split(needle).length - 1;

  it('covers every site in ONE document', () => {
    expect(report).toContain('Report scope:');
    expect(report).toContain('All sites — 4 projects');
    MOCK_PROJECTS.forEach((p) => expect(report).toContain(p.name));
    // Every appliance and every record in the business is in there
    MOCK_UNITS.forEach((u) => {
      expect(report).toContain(u.unitId);
      expect(report).toContain(u.serialNumber);
    });
    MOCK_SERVICE_RECORDS.forEach((r) => {
      expect(report).toContain(r.date);
      expect(report).toContain(r.technician);
    });
  });

  it('is one report, not four stapled together', () => {
    // A single header, a single closing, and the compliance sections stated
    // once — repeating them per site would bury the checklist.
    expect(countOf('EPA SECTION 608 — SERVICE RECORD INSPECTION REPORT')).toBe(1);
    expect(countOf('END OF REPORT')).toBe(1);
    expect(countOf('ADMINISTRATOR ACTION REQUIRED')).toBe(1);
    expect(countOf('OFFICIAL REFERENCES AND RETENTION')).toBe(1);
    expect(countOf('does not certify compliance')).toBe(1);
  });

  it('tabulates the sites and totals the whole business', () => {
    expect(report).toContain('SITES COVERED');
    expect(report).toContain('Appliances');
    expect(report).toContain('Added (lbs)');
    // The totals line: 4 sites, 4 appliances, 4 records, 2.4 lbs added
    // (only svc_002 added refrigerant — 2.4 lbs; the rest added none)
    expect(report).toMatch(/TOTAL — 4 sites\s+4\s+4\s+2\.4/);
  });

  it('sorts sites by name so two exports a week apart still line up', () => {
    const names = MOCK_PROJECTS.map((p) => p.name).sort((a, b) => a.localeCompare(b));
    const positions = names.map((name) => report.indexOf(`— ${name.toUpperCase()}`));
    positions.forEach((pos) => expect(pos).toBeGreaterThan(-1));
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('keeps its four sections in order', () => {
    const order = ['SECTION 1 —', 'SECTION 2 —', 'SECTION 3 —', 'SECTION 4 —'];
    let lastIndex = -1;
    order.forEach((heading) => {
      const index = report.indexOf(heading);
      expect(index).toBeGreaterThan(lastIndex);
      lastIndex = index;
    });
    // The compliance checklist and the references come after every site detail
    expect(report.indexOf('SITE DETAIL')).toBeLessThan(report.indexOf('ADMINISTRATOR ACTION REQUIRED'));
  });

  it('still reports a site removed from the catalog, and says the address is gone', () => {
    const withRemoved = buildCompanyEpaReport({
      company: MOCK_COMPANY,
      preparedBy: 'Michael Torres',
      generatedAt: new Date('2026-11-17T09:00:00'),
      sites: [
        ...sites,
        {
          project: {
            id: 'proj_deleted',
            name: 'Harbor Point Warehouse',
            address: '',
            contact: '',
            status: 'archived',
            removed: true,
          },
          units: unitsForProject(MOCK_UNITS, 'proj_001').map((u) => ({
            ...u,
            id: `${u.id}_removed`,
            unitId: `${u.unitId}-R`,
            projectId: 'proj_deleted',
            projectName: 'Harbor Point Warehouse',
          })),
          records: [],
        },
      ],
    });
    expect(withRemoved).toContain('Harbor Point Warehouse');
    expect(withRemoved).toContain('Removed from catalog — service records retained');
    expect(withRemoved).toContain('Not on file — site removed from catalog');
    expect(withRemoved).toContain('1 removed from catalog, records retained');
    // Its appliances are still registered in the document
    expect(withRemoved).toContain(`${MOCK_UNITS[0].unitId}-R`);
  });

  it('handles a business with no sites at all without crashing', () => {
    const empty = buildCompanyEpaReport({
      company: MOCK_COMPANY,
      sites: [],
      preparedBy: 'Michael Torres',
      generatedAt: new Date('2026-11-17T09:00:00'),
    });
    expect(empty).toContain('No projects are on file. Nothing to report.');
    expect(empty).toContain('All sites — 0 projects');
    expect(empty).toContain('END OF REPORT');
  });

  it('says "1 record", not "1 records", and keeps 0 and many plural', () => {
    // Pluralized copy goes wrong exactly at n = 1, and this document is handed
    // to a regulator, so all three cases are pinned.
    const oneSite = sites.filter((s) => s.project.id === 'proj_002'); // 1 unit, 1 record
    const one = buildCompanyEpaReport({
      company: MOCK_COMPANY,
      sites: oneSite,
      preparedBy: 'Michael Torres',
      generatedAt: new Date('2026-11-17T09:00:00'),
    });
    expect(one).toContain('across 1 record');
    expect(one).not.toContain('across 1 records');

    const zero = buildCompanyEpaReport({
      company: MOCK_COMPANY,
      sites: sites.filter((s) => s.project.id === 'proj_004'), // no units, no records
      preparedBy: 'Michael Torres',
      generatedAt: new Date('2026-11-17T09:00:00'),
    });
    expect(zero).toContain('across 0 records');

    // Riverside Office Tower has two visits. Totals are printed per site; the
    // grand totals for the whole business are the TOTAL row in Section 1.
    expect(report).toContain('across 2 records');
    expect(report).toMatch(/TOTAL — 4 sites\s+4\s+4\s+2\.4/);
  });

  it('indents site fields under their site heading, and draws one rule not two', () => {
    // Two identical dash lines back to back is what a section heading closing
    // rule plus a site heading opening rule used to print.
    expect(report).not.toContain(`${'-'.repeat(74)}\n${'-'.repeat(74)}`);
    expect(report).toContain('\n  Project name:');
    expect(report).toMatch(/SITE 1 OF 4 — [A-Z]/);
  });

  it('names the file after the company, not after one site', () => {
    expect(reportFileName(MOCK_COMPANY.name, 'txt')).toMatch(
      /^hvac-comply-summit-commercial-hvac-\d{4}-\d{2}-\d{2}\.txt$/
    );
  });
});

describe('CSV companion export', () => {
  const csv = buildRecordsCsv(project, units, records);

  it('has a header row and one row per record', () => {
    const lines = csv.split('\n');
    expect(lines[0]).toContain('Unit ID');
    expect(lines[0]).toContain('Refrigerant Added');
    expect(lines.length).toBe(records.length + 1);
  });

  it('quotes fields that contain commas', () => {
    expect(csv).toContain('"Quarterly preventive maintenance.');
    expect(csv).toContain(project.address.includes(',') ? `"${project.address}"` : project.address);
  });
});

describe('last service is derived from the log, never stored', () => {
  /**
   * REGRESSION. A unit row used to carry its own `lastService` and
   * `serviceCount`. One seeded appliance claimed "Nov 10, 2026" while having no
   * service records at all, and that date printed into the EPA report two lines
   * above "No service records on file for this appliance" — the document
   * contradicted itself in front of an inspector. Logging a visit never rewrote
   * the unit row, so the stored copy could only drift further.
   */
  const withVisits = MOCK_UNITS.find((u) => u.unitId === 'HVAC-2026-0001');
  const withoutVisits = MOCK_UNITS.find((u) => u.unitId === 'HVAC-2026-0002');

  it('returns the newest visit for an appliance that has a log', () => {
    expect(lastServiceFor(MOCK_SERVICE_RECORDS, withVisits)).toBe('Nov 12, 2026');
    expect(serviceCountFor(MOCK_SERVICE_RECORDS, withVisits)).toBe(2);
  });

  it('says an appliance with no log has never been serviced', () => {
    expect(serviceCountFor(MOCK_SERVICE_RECORDS, withoutVisits)).toBe(0);
    expect(lastServiceFor(MOCK_SERVICE_RECORDS, withoutVisits)).toBe('—');
  });

  it('prints that in the single-site report instead of a remembered date', () => {
    const report = buildEpaReport({
      company: MOCK_COMPANY,
      project,
      units: MOCK_UNITS,
      records: MOCK_SERVICE_RECORDS,
      preparedBy: 'Marcus Thompson',
      generatedAt: new Date(2026, 10, 17, 9, 0, 0),
    });
    // The appliance with no visits must not claim one…
    expect(report).not.toContain('Nov 10, 2026');
    // …and the two appliances that were serviced keep their real dates.
    expect(report).toContain('Nov 12, 2026');
    expect(report).toContain('Oct 28, 2026');
  });

  it('prints it in the company-wide report too', () => {
    const sites = MOCK_PROJECTS.map((p) => ({
      project: p,
      units: unitsForProject(MOCK_UNITS, p.id),
      records: recordsForProject(MOCK_SERVICE_RECORDS, unitsForProject(MOCK_UNITS, p.id)),
    }));
    const report = buildCompanyEpaReport({
      company: MOCK_COMPANY,
      sites,
      preparedBy: 'Marcus Thompson',
      generatedAt: new Date(2026, 10, 17, 9, 0, 0),
    });
    expect(report).not.toContain('Nov 10, 2026');
    expect(report).toContain('No service records on file for this appliance.');
  });

  it('no unit row stores a service date or count any more', () => {
    MOCK_UNITS.forEach((u) => {
      expect(u.lastService).toBeUndefined();
      expect(u.serviceCount).toBeUndefined();
    });
  });
});
