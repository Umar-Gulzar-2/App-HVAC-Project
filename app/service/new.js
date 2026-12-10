import React from 'react';
import LogService from '../../components/screens/tech/LogService';

/**
 * Route: /service/new — "Log a Service Visit".
 *
 * The path name is historical; what lives here now is the guided flow rather than
 * a bare form. A technician chooses the job site, then the appliance installed at
 * that site, and the visit is logged on the appliance's own screen, where its full
 * history is already on display. A record can therefore never be created without
 * an appliance attached to it, which the old standalone form allowed.
 */
export default function LogServiceRoute() {
  return <LogService />;
}
