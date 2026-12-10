/**
 * DataContext — local data store for Chunk 1 (mock data + full CRUD).
 *
 * Uses useReducer as required by the course outline. Seeded from
 * constants/mockData; every create/update/delete updates state
 * immediately so the admin workspace is fully functional in preview.
 * In Chunk 2+ this same shape will be backed by Firestore.
 *
 * Delete semantics (per proposal):
 * - Technicians, projects, AC models: DEACTIVATE (soft delete, reversible)
 * - AC units: DELETE (hard remove, with confirmation in UI)
 */
import React, { createContext, useContext, useMemo, useReducer } from 'react';
import {
  MOCK_COMPANY,
  MOCK_TECHNICIANS,
  MOCK_PROJECTS,
  MOCK_AC_MODELS,
  MOCK_UNITS,
  MOCK_SERVICE_RECORDS,
  MOCK_ATTENTION_CASES,
} from '../constants/mockData';

const DataContext = createContext(null);

const initialState = {
  company: MOCK_COMPANY,
  technicians: MOCK_TECHNICIANS,
  projects: MOCK_PROJECTS,
  models: MOCK_AC_MODELS,
  units: MOCK_UNITS,
  records: MOCK_SERVICE_RECORDS,
  cases: MOCK_ATTENTION_CASES,
};

function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

function dataReducer(state, action) {
  switch (action.type) {
    // ---------- Company ----------
    case 'UPDATE_COMPANY':
      return {
        ...state,
        company: { ...state.company, ...action.payload },
      };

    // ---------- Technicians ----------
    case 'ADD_TECHNICIAN':
      return {
        ...state,
        technicians: [
          {
            id: uid('tech'),
            status: 'active',
            ...action.payload,
            // recordsCount / lastActive are deliberately NOT stored: both are
            // derived from the service records at render time, so a stored
            // copy could only ever drift into a lie.
          },
          ...state.technicians,
        ],
      };
    case 'UPDATE_TECHNICIAN':
      return {
        ...state,
        technicians: state.technicians.map((t) =>
          t.id === action.payload.id ? { ...t, ...action.payload } : t
        ),
      };
    case 'SET_TECHNICIAN_STATUS':
      return {
        ...state,
        technicians: state.technicians.map((t) =>
          t.id === action.payload.id ? { ...t, status: action.payload.status } : t
        ),
      };
    /**
     * DELETE_TECHNICIAN — permanent removal of the account.
     *
     * Service records name their author in a plain string, so deleting the
     * account cannot erase or orphan the work they logged. The history stays
     * on file with the technician's name on it, which is what an EPA inspector
     * asks to see. Only the account itself goes away.
     */
    case 'DELETE_TECHNICIAN':
      return {
        ...state,
        technicians: state.technicians.filter((t) => t.id !== action.payload.id),
      };

    // ---------- Projects ----------
    case 'ADD_PROJECT':
      return {
        ...state,
        projects: [
          {
            id: uid('proj'),
            status: 'active',
            ...action.payload,
            // unitCount / lastService are deliberately NOT stored: both are
            // derived from the site's units and service records at render time,
            // so a stored copy could only ever drift into a lie.
          },
          ...state.projects,
        ],
      };
    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.payload.id ? { ...p, ...action.payload } : p
        ),
      };
    case 'SET_PROJECT_STATUS':
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.payload.id ? { ...p, status: action.payload.status } : p
        ),
      };
    /**
     * DELETE_PROJECT — permanent removal of the site from the catalog.
     *
     * Units keep a denormalised copy of projectId and projectName, and records
     * keep the unit they were logged against, so neither the appliance register
     * nor the service log is touched. History rebuilds an archived row for the
     * site from those units and stays readable and exportable. What leaves with
     * the project is its address and site contact.
     */
    case 'DELETE_PROJECT':
      return {
        ...state,
        projects: state.projects.filter((p) => p.id !== action.payload.id),
      };

    // ---------- AC models ----------
    case 'ADD_MODEL':
      return {
        ...state,
        models: [
          { id: uid('model'), status: 'active', ...action.payload },
          ...state.models,
        ],
      };
    case 'UPDATE_MODEL':
      return {
        ...state,
        models: state.models.map((m) =>
          m.id === action.payload.id ? { ...m, ...action.payload } : m
        ),
      };
    case 'SET_MODEL_STATUS':
      return {
        ...state,
        models: state.models.map((m) =>
          m.id === action.payload.id ? { ...m, status: action.payload.status } : m
        ),
      };
    /**
     * DELETE_MODEL — permanent removal from the equipment catalog.
     *
     * Installed units already carry their own copy of manufacturer, model and
     * equipmentType, so every registered appliance keeps its full identity and
     * its service log. The catalog entry is what disappears, not the equipment.
     */
    case 'DELETE_MODEL':
      return {
        ...state,
        models: state.models.filter((m) => m.id !== action.payload.id),
      };

    // ---------- AC units ----------
    case 'ADD_UNIT':
      return {
        ...state,
        units: [
          {
            id: uid('unit'),
            status: 'active',
            // No serviceCount and no lastService: both are derived from the
            // service records at render time, so a stored copy could only drift.
            ...action.payload,
          },
          ...state.units,
        ],
      };
    case 'UPDATE_UNIT':
      return {
        ...state,
        units: state.units.map((u) =>
          u.id === action.payload.id ? { ...u, ...action.payload } : u
        ),
      };
    case 'DELETE_UNIT':
      return {
        ...state,
        units: state.units.filter((u) => u.id !== action.payload.id),
      };

    // ---------- Service records ----------
    /**
     * APPEND-ONLY, ON PURPOSE. There is no UPDATE_RECORD and no DELETE_RECORD.
     * A logged visit is the evidence an inspector reads: 40 CFR Part 82 Subpart F
     * expects the date, the type of service, the quantity of refrigerant added and
     * who did the work, retained three years. Letting a record be edited or
     * removed would let the history say something that never happened, so a
     * mistake is corrected by logging another visit, not by rewriting one.
     *
     * The record carries projectId and technicianId as well as the display names.
     * The names keep a deleted project or a departed technician readable in the
     * log; the ids make "every visit at this site" and "this technician's work"
     * a direct filter instead of a join through the unit register.
     */
    case 'ADD_RECORD':
      return {
        ...state,
        records: [{ id: uid('svc'), ...action.payload }, ...state.records],
      };

    default:
      return state;
  }
}

export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(dataReducer, initialState);

  const value = useMemo(
    () => ({
      company: state.company,
      updateCompany: (data) => dispatch({ type: 'UPDATE_COMPANY', payload: data }),

      technicians: state.technicians,
      projects: state.projects,
      models: state.models,
      units: state.units,
      records: state.records,
      cases: state.cases,

      addTechnician: (data) => dispatch({ type: 'ADD_TECHNICIAN', payload: data }),
      updateTechnician: (data) => dispatch({ type: 'UPDATE_TECHNICIAN', payload: data }),
      setTechnicianStatus: (id, status) =>
        dispatch({ type: 'SET_TECHNICIAN_STATUS', payload: { id, status } }),
      deleteTechnician: (id) => dispatch({ type: 'DELETE_TECHNICIAN', payload: { id } }),

      addProject: (data) => dispatch({ type: 'ADD_PROJECT', payload: data }),
      updateProject: (data) => dispatch({ type: 'UPDATE_PROJECT', payload: data }),
      setProjectStatus: (id, status) =>
        dispatch({ type: 'SET_PROJECT_STATUS', payload: { id, status } }),
      deleteProject: (id) => dispatch({ type: 'DELETE_PROJECT', payload: { id } }),

      addModel: (data) => dispatch({ type: 'ADD_MODEL', payload: data }),
      updateModel: (data) => dispatch({ type: 'UPDATE_MODEL', payload: data }),
      setModelStatus: (id, status) =>
        dispatch({ type: 'SET_MODEL_STATUS', payload: { id, status } }),
      deleteModel: (id) => dispatch({ type: 'DELETE_MODEL', payload: { id } }),

      addUnit: (data) => dispatch({ type: 'ADD_UNIT', payload: data }),
      updateUnit: (data) => dispatch({ type: 'UPDATE_UNIT', payload: data }),
      deleteUnit: (id) => dispatch({ type: 'DELETE_UNIT', payload: { id } }),

      // Deliberately no updateRecord / deleteRecord — see ADD_RECORD.
      addRecord: (data) => dispatch({ type: 'ADD_RECORD', payload: data }),
    }),
    [state]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}

export default DataContext;
