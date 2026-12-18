import { Redirect, Switch } from 'react-router-dom';
import { AuthRoute } from 'lanl-weblogin-oauth2';

import ExhibitHClauseList from './ExhibitHClauseList';
import ExhibitHClauseForm from './ExhibitHClauseForm';

function ExhibitHClause() {
  return (
    <Switch>
      <AuthRoute path={['/app/exhibit-hqc/form/:id', '/app/exhibit-hqc/new']} component={ExhibitHClauseForm} />
      <AuthRoute path='/app/exhibit-hqc/list' component={ExhibitHClauseList} />
      <Redirect to='/app/home' />
    </Switch>
  );
}

export default ExhibitHClause;
