import { Switch } from 'react-router-dom';
import { AuthRoute } from 'lanl-weblogin-oauth2';

import AcceptancePlanPrintView from './AcceptancePlanPrintView';
import AcceptancePlanList from './AcceptancePlanList';
import AcceptancePlanForm from './AcceptancePlanForm';

function AcceptancePlans() {
  return (
    <Switch>
      <AuthRoute path='/app/acceptanceplan/list' component={AcceptancePlanList} />
      <AuthRoute
        path={['/app/acceptanceplan/form/:id', '/app/acceptanceplan/form']}
        component={AcceptancePlanForm}
      />
      <AuthRoute
        path="/app/acceptanceplan/print/:id"
        component={AcceptancePlanPrintView}
      />
    </Switch>
  );
}

export default AcceptancePlans;
