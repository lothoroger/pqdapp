import React, { useEffect } from 'react';
import { Redirect, Route, Switch } from 'react-router-dom';

import ReportBuilder from './ReportBuilder';
import ReportView from './ReportView';
import SavedReports from './SavedReports';

function Reports() {
  useEffect(() => {
    document.title = 'PQD';
  }, []);
  return (
    <Switch>
      <Route path='/app/reports/builder/:id' component={ReportBuilder} />
      <Route path='/app/reports/builder' component={ReportBuilder} />
      <Route path='/app/reports/saved' component={SavedReports} />
      <Route path='/app/reports/view/:id' component={ReportView} />
      <Redirect to='/app/reports/saved' />
    </Switch>
  );
};

export default Reports;
