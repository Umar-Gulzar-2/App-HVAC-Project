/**
 * Data store tests — verifies the CRUD reducer behind the admin
 * workspace (technicians, projects, AC models, AC units).
 */
import React from 'react';
import { Text } from 'react-native';
import { render, act } from '@testing-library/react-native';
import { DataProvider, useData } from '../context/DataContext';
import { MOCK_TECHNICIANS, MOCK_USERS } from '../constants/mockData';
import { findTechnicianRecord, technicianAttribution } from '../utils/technicians';

let api;
function Probe() {
  api = useData();
  return <Text>probe</Text>;
}

function setup() {
  render(
    <DataProvider>
      <Probe />
    </DataProvider>
  );
  // Always read the latest context value (state updates re-render Probe)
  return () => api;
}

describe('DataContext CRUD', () => {
  it('starts with the seeded mock data', () => {
    const get = setup();
    expect(get().technicians.length).toBe(4);
    expect(get().projects.length).toBe(4);
    expect(get().models.length).toBe(4);
    expect(get().units.length).toBe(4);
  });

  it('adds a technician', () => {
    const get = setup();
    const before = get().technicians.length;
    act(() => {
      get().addTechnician({ name: 'New Tech', email: 'new@company.com' });
    });
    expect(get().technicians.length).toBe(before + 1);
    expect(get().technicians[0].name).toBe('New Tech');
    expect(get().technicians[0].status).toBe('active');
  });

  it('updates a technician', () => {
    const get = setup();
    const target = get().technicians[0];
    act(() => {
      get().updateTechnician({ id: target.id, name: 'Renamed Tech' });
    });
    expect(get().technicians.find((t) => t.id === target.id).name).toBe('Renamed Tech');
  });

  it('deactivates and reactivates a technician', () => {
    const get = setup();
    const target = get().technicians[0];
    act(() => {
      get().setTechnicianStatus(target.id, 'inactive');
    });
    expect(get().technicians.find((t) => t.id === target.id).status).toBe('inactive');
    act(() => {
      get().setTechnicianStatus(target.id, 'active');
    });
    expect(get().technicians.find((t) => t.id === target.id).status).toBe('active');
  });

  it('adds, updates, and deactivates a project', () => {
    const get = setup();
    const before = get().projects.length;
    act(() => {
      get().addProject({ name: 'New Tower', address: '100 Main St, Dallas, TX' });
    });
    expect(get().projects.length).toBe(before + 1);
    const created = get().projects[0];
    expect(created.status).toBe('active');
    act(() => {
      get().updateProject({ id: created.id, name: 'Renamed Tower' });
    });
    expect(get().projects.find((p) => p.id === created.id).name).toBe('Renamed Tower');
    act(() => {
      get().setProjectStatus(created.id, 'inactive');
    });
    expect(get().projects.find((p) => p.id === created.id).status).toBe('inactive');
  });

  it('adds, updates, and deactivates an AC model', () => {
    const get = setup();
    const before = get().models.length;
    act(() => {
      get().addModel({ manufacturer: 'York', model: 'YCD*48', equipmentType: 'Rooftop Unit' });
    });
    expect(get().models.length).toBe(before + 1);
    const created = get().models[0];
    act(() => {
      get().updateModel({ id: created.id, capacity: '25 tons' });
    });
    expect(get().models.find((m) => m.id === created.id).capacity).toBe('25 tons');
    act(() => {
      get().setModelStatus(created.id, 'inactive');
    });
    expect(get().models.find((m) => m.id === created.id).status).toBe('inactive');
  });

  it('adds, updates, and deletes an AC unit', () => {
    const get = setup();
    const before = get().units.length;
    act(() => {
      get().addUnit({
        unitId: 'HVAC-2026-0005',
        projectId: 'proj_001',
        projectName: 'Riverside Office Tower',
        modelId: 'model_001',
        manufacturer: 'Carrier',
        model: '48TC*24',
        serialNumber: 'SN-NEW-999',
        refrigerant: 'R-410A',
        fullCharge: '20.0 lbs',
      });
    });
    expect(get().units.length).toBe(before + 1);
    const created = get().units[0];
    expect(created.serialNumber).toBe('SN-NEW-999');
    act(() => {
      get().updateUnit({ id: created.id, fullCharge: '21.5 lbs' });
    });
    expect(get().units.find((u) => u.id === created.id).fullCharge).toBe('21.5 lbs');
    act(() => {
      get().deleteUnit(created.id);
    });
    expect(get().units.length).toBe(before);
    expect(get().units.find((u) => u.id === created.id)).toBeUndefined();
  });
});

describe('DataContext permanent delete', () => {
  /**
   * The rule behind all three: an administrator may erase a catalog entry for
   * good, but the service log is not theirs to erase. Units carry their own
   * copy of projectId, projectName, manufacturer, model and equipment type,
   * and records name their technician in a plain string — so deleting the
   * parent cannot take the history with it.
   */

  it('deletes a technician permanently and leaves their records attributed', () => {
    const get = setup();
    const before = get().technicians.length;
    const recordsBefore = get().records.length;

    act(() => {
      get().deleteTechnician('tech_001');
    });

    expect(get().technicians.length).toBe(before - 1);
    expect(get().technicians.find((t) => t.id === 'tech_001')).toBeUndefined();
    // James Rivera logged every seeded record; the attribution survives him
    expect(get().records.length).toBe(recordsBefore);
    expect(get().records.every((r) => r.technician === 'James Rivera')).toBe(true);
  });

  it('deletes a project permanently and leaves its units and records', () => {
    const get = setup();
    const before = get().projects.length;
    const unitsBefore = get().units.filter((u) => u.projectId === 'proj_001').length;

    act(() => {
      get().deleteProject('proj_001');
    });

    expect(get().projects.length).toBe(before - 1);
    expect(get().projects.find((p) => p.id === 'proj_001')).toBeUndefined();
    expect(unitsBefore).toBeGreaterThan(0);
    expect(get().units.filter((u) => u.projectId === 'proj_001').length).toBe(unitsBefore);
    expect(get().records.length).toBe(8);
  });

  it('deletes an AC model permanently and leaves units installed from it intact', () => {
    const get = setup();
    const before = get().models.length;

    act(() => {
      get().deleteModel('model_001');
    });

    expect(get().models.length).toBe(before - 1);
    expect(get().models.find((m) => m.id === 'model_001')).toBeUndefined();

    const orphan = get().units.find((u) => u.modelId === 'model_001');
    expect(orphan).toBeTruthy();
    expect(orphan.manufacturer).toBe('Carrier');
    expect(orphan.model).toBe('48TC*24');
    expect(orphan.equipmentType).toBeTruthy();
    expect(get().records.length).toBe(8);
  });

  it('deleting an unknown id changes nothing', () => {
    const get = setup();
    const projects = get().projects.length;
    const models = get().models.length;
    const techs = get().technicians.length;

    act(() => {
      get().deleteProject('does_not_exist');
      get().deleteModel('does_not_exist');
      get().deleteTechnician('does_not_exist');
    });

    expect(get().projects.length).toBe(projects);
    expect(get().models.length).toBe(models);
    expect(get().technicians.length).toBe(techs);
  });

  it('stores no stale counters on a newly added project', () => {
    const get = setup();
    act(() => {
      get().addProject({ name: 'Lakeside Clinic', address: '400 Lake Rd, Dallas, TX' });
    });
    const created = get().projects[0];
    expect(created.name).toBe('Lakeside Clinic');
    expect(created.unitCount).toBeUndefined();
    expect(created.lastService).toBeUndefined();
  });
});

describe('session → roster resolution (who a visit is attributed to)', () => {
  const session = MOCK_USERS.technician;

  it('matches by email even though the two ids differ', () => {
    /**
     * The signed-in technician is `user_tech_001` while the roster entry the
     * administrator edits is `tech_001`. Looking the technician up by
     * `user.id` returns undefined, and a screen that did that would save a
     * service record against an author that does not exist. Chunk 2 removes the
     * gap by making the auth uid the document id; until then this is the rule.
     */
    expect(session.id).not.toBe(MOCK_TECHNICIANS[0].id);
    const record = findTechnicianRecord(MOCK_TECHNICIANS, session);
    expect(record.id).toBe('tech_001');
    expect(record.name).toBe('James Rivera');
  });

  it('falls back to the name when the session email is missing or changed', () => {
    const record = findTechnicianRecord(MOCK_TECHNICIANS, {
      id: 'user_tech_001',
      name: 'James Rivera',
      email: '',
    });
    expect(record?.id).toBe('tech_001');
  });

  it('ignores case and stray spaces in either key', () => {
    const record = findTechnicianRecord(MOCK_TECHNICIANS, {
      name: '  james rivera ',
      email: 'JAMES.Rivera@SummitCommercial.Example ',
    });
    expect(record?.id).toBe('tech_001');
  });

  it('returns nothing for someone who is not on the roster', () => {
    // The administrator is a real user with no technician record
    expect(findTechnicianRecord(MOCK_TECHNICIANS, MOCK_USERS.admin)).toBeNull();
    expect(findTechnicianRecord(MOCK_TECHNICIANS, null)).toBeNull();
    expect(findTechnicianRecord(undefined, session)).toBeNull();
  });

  it('supplies both the display name and the roster id for a record', () => {
    expect(technicianAttribution(MOCK_TECHNICIANS, session)).toEqual({
      name: 'James Rivera',
      id: 'tech_001',
    });
  });

  it('still names an author when the roster entry was deleted mid-session', () => {
    /**
     * A visit is never logged as performed by nobody: if the administrator
     * deleted the account while the technician was still signed in, the session
     * itself supplies the name and the id.
     */
    const without = MOCK_TECHNICIANS.filter((t) => t.id !== 'tech_001');
    expect(technicianAttribution(without, session)).toEqual({
      name: 'James Rivera',
      id: 'user_tech_001',
    });
  });
});
