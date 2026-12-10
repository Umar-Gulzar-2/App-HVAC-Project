import React from 'react';
import UnitDetails from '../../components/screens/tech/UnitDetails';

/**
 * Route: /unit/[id] — one appliance, its service history, and the visit log.
 *
 * Thin wrapper: the screen lives in components/screens so the route file only
 * declares the route, like every other screen in the app.
 */
export default function UnitDetailsRoute() {
  return <UnitDetails />;
}
