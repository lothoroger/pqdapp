import { useEffect, useState } from 'react';
import { Redirect, Route, Switch } from 'react-router-dom';
import { AuthRoute, AuthAPI } from 'lanl-weblogin-oauth2';
import { Admin } from './pages';
import config from './api/config';

import TestSigPage from './pages/TestSigPage';
import PQD from './Modules/PQD';
import ExhibitHs from './Modules/ExhibitH';
import ExhibitHClause from './Modules/ExhibitHClause/';
import AcceptancePlan from './Modules/AcceptancePlan/';
import Form2033 from './Modules/Form2033/';
import F2033Facilities from './Modules/F2033Facilities';

import y from './utils/yup';
import isEmpty from 'lodash.isempty';
import { FeatureFlagProvider } from './FeatureFlagContext';

const { roles } = config.app;

const userSchema = y.object({
  email: y.string().required(),
  first_name: y.string().required(),
  group: y.string().required(),
  name: y.string().required(),
  // rlm: y.object(),
  z_number: y.string().required(),
});

function App() {
  const [user, setUser] = useState(AuthAPI.user);

  useEffect(() => {
    async function getSession() {
      if (!userSchema.isValidSync(user)) {
        await AuthAPI.login();
        setUser(AuthAPI.user);
      }
    }

    getSession();
  }, []);

  // show a loggin message if user object doesn't match validation
  if (isEmpty(user)) {
    return (
      <h3>Logging you in...</h3>
    );
  }

  return (
    <FeatureFlagProvider>
      <Switch>
        {/* User Routes  */}
        <AuthRoute path='/app/home' component={PQD} />
        <AuthRoute path='/app/search' component={PQD} />
        <AuthRoute path='/app/exhibit-h/*' component={ExhibitHs} />
        <AuthRoute path='/app/exhibit-hqc/form/*' component={ExhibitHClause} roles={[roles.exHRoles['ExhibitH & Accept Admin'], roles.systemRoles['Super Admin']]} />
        <AuthRoute path='/app/exhibit-hqc/*' component={ExhibitHClause} />
        <AuthRoute path='/app/acceptanceplan/*' component={AcceptancePlan} />
        <AuthRoute path='/app/form2033/*' component={Form2033} />
        <AuthRoute path='/app/f2033/facilities/*' component={F2033Facilities} roles={[roles.f2033Roles['F2033 Admin'], roles.systemRoles['Super Admin']]} />
        <AuthRoute path='/app/signature' component={TestSigPage} />

        {/* Admin Routes  */}
        <AuthRoute path='/app/admin' component={Admin} roles={[roles.exHRoles['ExhibitH & Accept Admin'], roles.f2033Roles['F2033 Admin'], roles.systemRoles.developer, roles.systemRoles['Super Admin']]} />

        {/* Other Routes */}
        <Route
          path='/app/logout'
          component={() => {
            AuthAPI.logout();
            return null;
          }}
        />
        <Redirect to='/app/home' />
      </Switch>
    </FeatureFlagProvider>
  );
}

export default App;
