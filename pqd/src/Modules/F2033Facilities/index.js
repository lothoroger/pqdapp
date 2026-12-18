import { Redirect, Switch } from 'react-router-dom';
import { AuthRoute } from 'lanl-weblogin-oauth2';
import F2033FacilitiesForm from './F2033FacilitiesForm/Form';
import F2033FacilitiesList from './F2033FacilitiesList';

function F2033Facilities() {
  return (
    <Switch>
      <AuthRoute
        path={['/app/f2033/facilities/record/:id', '/app/f2033/facilities/new']}
        component={F2033FacilitiesForm}
      />
      <AuthRoute
        path="/app/f2033/facilities/list"
        component={F2033FacilitiesList}
      />
      <Redirect to="/app/home" />
    </Switch>
  );
}

export default F2033Facilities;
