import { Switch } from 'react-router-dom';
import { AuthRoute } from 'lanl-weblogin-oauth2';

import ExhibitH from './ExhibitH';
import ExhibitHForm from './ExhibitHForm';
import ExhibitHList from './ExhibitHList';
import ExhibitHPrintView from './ExhibitHPrintView';
import MasterExhibitHList from './MasterExhibitHList';

function ExhibitHs() {
  return (
    <Switch>
      <AuthRoute path='/app/exhibit-h/list' component={ExhibitHList} />
      <AuthRoute path='/app/exhibit-h/master-list' component={MasterExhibitHList} />
      <AuthRoute
        path={['/app/exhibit-h/master-form/:id', '/app/exhibit-h/master-form']}
        component={ExhibitHForm}
      />
      <AuthRoute
        path={['/app/exhibit-h/form/:id', '/app/exhibit-h/form']}
        component={ExhibitHForm}
      />
      <AuthRoute
        path="/app/exhibit-h/print/:id"
        component={ExhibitHPrintView}
      />
      <AuthRoute path="/app/exhibit-h/:id" component={ExhibitH} />
    </Switch>
  );
}

export default ExhibitHs;
