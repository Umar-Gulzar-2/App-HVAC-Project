/**
 * Temporary mock data for Chunk 1 — navigation and UI preview only.
 * This will be replaced by Firestore data in Chunk 2+.
 * Clearly labeled so it is never mistaken for real records.
 */

export const MOCK_COMPANY = {
  id: 'company_demo_001',
  name: 'Summit Commercial HVAC',
  address: '4820 Industrial Parkway, Dallas, TX 75207',
  phone: '(214) 555-0148',
  email: 'office@summitcommercial.example',
};

export const MOCK_USERS = {
  admin: {
    id: 'user_admin_001',
    name: 'Marcus Thompson',
    email: 'marcus@summitcommercial.example',
    role: 'admin',
    roleLabel: 'Owner / Administrator',
    companyId: MOCK_COMPANY.id,
    status: 'active',
    initials: 'MT',
  },
  technician: {
    id: 'user_tech_001',
    name: 'James Rivera',
    email: 'james.rivera@summitcommercial.example',
    role: 'technician',
    roleLabel: 'HVAC Technician',
    companyId: MOCK_COMPANY.id,
    status: 'active',
    initials: 'JR',
    phone: '(214) 555-0117',
  },
};

export const MOCK_PROJECTS = [
  {
    id: 'proj_001',
    name: 'Riverside Office Tower',
    address: '1200 Riverwalk Dr, Dallas, TX',
    status: 'active',
    contact: 'Facilities — D. Chen',
  },
  {
    id: 'proj_002',
    name: 'Northgate Retail Center',
    address: '8900 N Central Expy, Dallas, TX',
    status: 'active',
    contact: 'Property Mgr — S. Patel',
  },
  {
    id: 'proj_003',
    name: 'Harborview Medical Plaza',
    address: '3401 Harbor Blvd, Irving, TX',
    status: 'active',
    contact: 'Building Ops — K. Nguyen',
  },
  {
    id: 'proj_004',
    name: 'Westfield Distribution Hub',
    address: '2200 W Airport Fwy, Irving, TX',
    status: 'inactive',
    contact: 'Warehouse — R. Alvarez',
  },
];

export const MOCK_AC_MODELS = [
  { id: 'model_001', status: 'active', manufacturer: 'Carrier', model: '48TC*24', equipmentType: 'Rooftop Unit', capacity: '20 tons' },
  { id: 'model_002', status: 'active', manufacturer: 'Trane', model: 'Precedent TKD', equipmentType: 'Rooftop Unit', capacity: '15 tons' },
  { id: 'model_003', status: 'active', manufacturer: 'Lennox', model: 'KCA*36', equipmentType: 'Rooftop Unit', capacity: '30 tons' },
  { id: 'model_004', status: 'active', manufacturer: 'Daikin', model: 'DCH*60', equipmentType: 'Split System', capacity: '5 tons' },
];

export const MOCK_UNITS = [
  {
    id: 'unit_001',
    unitId: 'HVAC-2026-0001',
    projectId: 'proj_001',
    projectName: 'Riverside Office Tower',
    modelId: 'model_001',
    manufacturer: 'Carrier',
    model: '48TC*24',
    equipmentType: 'Rooftop Unit',
    serialNumber: 'SN-CAR-8841207',
    installDate: 'Mar 15, 2024',
    refrigerant: 'R-410A',
    fullCharge: '18.5 lbs',
    status: 'active',
  },
  {
    id: 'unit_002',
    unitId: 'HVAC-2026-0002',
    projectId: 'proj_001',
    projectName: 'Riverside Office Tower',
    modelId: 'model_002',
    manufacturer: 'Trane',
    model: 'Precedent TKD',
    equipmentType: 'Rooftop Unit',
    serialNumber: 'SN-TRN-5520193',
    installDate: 'Jun 02, 2024',
    refrigerant: 'R-410A',
    fullCharge: '22.0 lbs',
    status: 'active',
  },
  {
    id: 'unit_003',
    unitId: 'HVAC-2026-0003',
    projectId: 'proj_002',
    projectName: 'Northgate Retail Center',
    modelId: 'model_003',
    manufacturer: 'Lennox',
    model: 'KCA*36',
    equipmentType: 'Rooftop Unit',
    serialNumber: 'SN-LNX-7712045',
    installDate: 'Jan 20, 2025',
    refrigerant: 'R-454B',
    fullCharge: '26.5 lbs',
    status: 'active',
  },
  {
    id: 'unit_004',
    unitId: 'HVAC-2026-0004',
    projectId: 'proj_003',
    projectName: 'Harborview Medical Plaza',
    modelId: 'model_004',
    manufacturer: 'Daikin',
    model: 'DCH*60',
    equipmentType: 'Split System',
    serialNumber: 'SN-DAK-3309871',
    installDate: 'Aug 11, 2023',
    refrigerant: 'R-410A',
    fullCharge: '9.2 lbs',
    status: 'active',
  },
];

export const MOCK_SERVICE_RECORDS = [
  {
    id: 'svc_001',
    projectId: 'proj_001',
    unitId: 'HVAC-2026-0001',
    projectName: 'Riverside Office Tower',
    type: 'Maintenance',
    date: 'Nov 12, 2026',
    technician: 'James Rivera',
    technicianId: 'tech_001',
    workPerformed: 'Quarterly preventive maintenance. Cleaned coils, replaced filters, checked belt tension and electrical connections. All readings within normal range.',
    refrigerantAdded: '0 lbs',
    notes: 'System running normally. Next visit due Feb 2027.',
  },
  {
    id: 'svc_002',
    projectId: 'proj_001',
    unitId: 'HVAC-2026-0001',
    projectName: 'Riverside Office Tower',
    type: 'Refrigerant Service',
    date: 'Oct 28, 2026',
    technician: 'James Rivera',
    technicianId: 'tech_001',
    workPerformed: 'Recovered and topped off refrigerant after low-charge alarm. Leak check performed at 350 psi. No leak found. Charged to nameplate specification.',
    refrigerantAdded: '2.4 lbs R-410A',
    notes: 'Monitor charge at next visit. If loss repeats, schedule detailed leak inspection.',
  },
  {
    id: 'svc_003',
    projectId: 'proj_002',
    unitId: 'HVAC-2026-0003',
    projectName: 'Northgate Retail Center',
    type: 'Repair',
    date: 'Nov 8, 2026',
    technician: 'James Rivera',
    technicianId: 'tech_001',
    workPerformed: 'Replaced failed run capacitor and contactor. Verified compressor start and full cooling cycle. Customer confirmed normal operation.',
    refrigerantAdded: '0 lbs',
    notes: 'Old parts retained for inspection per company policy.',
  },
  {
    id: 'svc_004',
    projectId: 'proj_003',
    unitId: 'HVAC-2026-0004',
    projectName: 'Harborview Medical Plaza',
    type: 'Maintenance',
    date: 'Oct 30, 2026',
    technician: 'James Rivera',
    technicianId: 'tech_001',
    workPerformed: 'Semi-annual maintenance. Coil wash, filter replacement, drain line flush, and full operational test.',
    refrigerantAdded: '0 lbs',
    notes: 'Drain pan shows light corrosion — monitor.',
  },
  /**
   * The four entries below are COMMISSIONING records, one per registered
   * appliance, written by the install flow on the day the unit was installed.
   * They are backfilled here so the seed register obeys the rule the app now
   * enforces: every appliance has a history from the moment it is registered.
   * Without them a unit installed in 2024 would have an install date and no
   * log entry at all — the same kind of half-recorded appliance that once
   * claimed a service date it never had.
   *
   * `refrigerantAdded` is '—' rather than a quantity: the factory charge ships
   * with the unit and is held on the appliance record, so nothing was "added"
   * in the sense 40 CFR 82 Subpart F asks about. utils/report.js excludes this
   * record type from the EPA service log and its totals for the same reason,
   * while the app shows it in the appliance's history.
   */
  {
    id: 'inst_001',
    projectId: 'proj_001',
    unitId: 'HVAC-2026-0001',
    projectName: 'Riverside Office Tower',
    type: 'Installation',
    date: 'Mar 15, 2024',
    technician: 'James Rivera',
    technicianId: 'tech_001',
    workPerformed: 'First-time installation — Carrier 48TC*24 rooftop unit set, brazed, nitrogen pressure-tested, evacuated and commissioned. Registered as HVAC-2026-0001.',
    refrigerantAdded: '—',
    notes: 'Nameplate charge 18.5 lbs R-410A. Recorded on the appliance, not added during a service visit.',
  },
  {
    id: 'inst_002',
    projectId: 'proj_001',
    unitId: 'HVAC-2026-0002',
    projectName: 'Riverside Office Tower',
    type: 'Installation',
    date: 'Jun 02, 2024',
    technician: 'James Rivera',
    technicianId: 'tech_001',
    workPerformed: 'First-time installation — Trane Precedent TKD rooftop unit set, brazed, nitrogen pressure-tested, evacuated and commissioned. Registered as HVAC-2026-0002.',
    refrigerantAdded: '—',
    notes: 'Nameplate charge 22.0 lbs R-410A. Recorded on the appliance, not added during a service visit.',
  },
  {
    id: 'inst_003',
    projectId: 'proj_002',
    unitId: 'HVAC-2026-0003',
    projectName: 'Northgate Retail Center',
    type: 'Installation',
    date: 'Jan 20, 2025',
    technician: 'James Rivera',
    technicianId: 'tech_001',
    workPerformed: 'First-time installation — Lennox KCA*36 rooftop unit set, brazed, nitrogen pressure-tested, evacuated and commissioned. Registered as HVAC-2026-0003.',
    refrigerantAdded: '—',
    notes: 'Nameplate charge 26.5 lbs R-454B. Recorded on the appliance, not added during a service visit.',
  },
  {
    id: 'inst_004',
    projectId: 'proj_003',
    unitId: 'HVAC-2026-0004',
    projectName: 'Harborview Medical Plaza',
    type: 'Installation',
    date: 'Aug 11, 2023',
    technician: 'James Rivera',
    technicianId: 'tech_001',
    workPerformed: 'First-time installation — Daikin DCH*60 split system set, line set brazed, pressure-tested, evacuated and commissioned. Registered as HVAC-2026-0004.',
    refrigerantAdded: '—',
    notes: 'Nameplate charge 9.2 lbs R-410A. Recorded on the appliance, not added during a service visit.',
  },
];

export const MOCK_ATTENTION_CASES = [
  {
    id: 'case_001',
    unitId: 'HVAC-2026-0001',
    projectName: 'Riverside Office Tower',
    title: 'Refrigerant added — review recommended',
    reason: 'Refrigerant was added on Oct 28, 2026. Please confirm leak-check documentation is complete.',
    status: 'open',
    priority: 'medium',
    created: 'Oct 28, 2026',
    technician: 'James Rivera',
  },
  {
    id: 'case_002',
    unitId: 'HVAC-2026-0004',
    projectName: 'Harborview Medical Plaza',
    title: 'Incomplete service information',
    reason: 'Service record is missing test notes. Admin review is needed before this record is considered complete.',
    status: 'open',
    priority: 'low',
    created: 'Oct 30, 2026',
    technician: 'James Rivera',
  },
];

/**
 * EPA Section 608 technician certification types — the four EPA defines under
 * 40 CFR Part 82, Subpart F. Universal means Core plus all three types, and its
 * Core test must be proctored.
 *
 * There is deliberately NO expiry field anywhere in this app: EPA states that
 * Section 608 credentials do not expire, with no renewal and no continuing
 * education. Adding a renewal date would invent a deadline the regulation does
 * not contain. Certification numbers are issued by the EPA-approved certifying
 * organization, not by EPA, so their format varies by issuer and is never
 * validated here.
 */
export const EPA_608_CERT_TYPES = ['Type I', 'Type II', 'Type III', 'Universal'];

export const MOCK_TECHNICIANS = [
  {
    id: 'tech_001',
    name: 'James Rivera',
    email: 'james.rivera@summitcommercial.example',
    companyId: MOCK_COMPANY.id,
    role: 'technician',
    status: 'active',
    initials: 'JR',
    phone: '(214) 555-0117',
    epaCertType: 'Universal',
    epaCertNumber: '4471902',
    epaCertOrg: 'ESCO Institute',
  },
  {
    id: 'tech_002',
    name: 'Priya Nair',
    email: 'priya.nair@summitcommercial.example',
    companyId: MOCK_COMPANY.id,
    role: 'technician',
    status: 'active',
    initials: 'PN',
    phone: '(214) 555-0128',
    epaCertType: 'Type II',
    epaCertNumber: '3318775',
    epaCertOrg: 'Mainstream Engineering',
  },
  {
    id: 'tech_003',
    name: 'Tom Becker',
    email: 'tom.becker@summitcommercial.example',
    companyId: MOCK_COMPANY.id,
    role: 'technician',
    status: 'active',
    initials: 'TB',
    phone: '(469) 555-0142',
  },
  {
    id: 'tech_004',
    name: 'Angela Brooks',
    email: 'angela.brooks@summitcommercial.example',
    companyId: MOCK_COMPANY.id,
    role: 'technician',
    status: 'inactive',
    initials: 'AB',
    phone: '(469) 555-0163',
  },
];

/**
 * What a technician can log as a service visit.
 *
 * 'Installation' is deliberately NOT here, but it IS a real record type: the
 * install flow writes one when an appliance is first registered, so a unit's
 * history starts on the day it was commissioned instead of the first time it
 * broke. It is not offered in this list because a first-time install is its own
 * flow (Install a Unit) — it picks a model from the administrator's catalog,
 * captures the serial number, refrigerant and full charge, and assigns the
 * permanent unit ID. Letting an install be logged as an ordinary visit as well
 * would create a second way to add equipment that assigns no ID and registers
 * nothing in the appliance register.
 *
 * A REPLACEMENT visit is logged against the unit being taken out of service, and
 * the form then offers the install flow for the new one — which writes that new
 * unit's own commissioning entry.
 *
 * `INSTALL_RECORD_TYPE` in utils/report.js is the single source of that string.
 */
export const SERVICE_TYPES = ['Repair', 'Maintenance', 'Refrigerant Service', 'Replacement'];

export const REFRIGERANT_TYPES = ['R-410A', 'R-454B', 'R-32', 'R-134a', 'R-22', 'Other'];
