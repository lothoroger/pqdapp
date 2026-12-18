import { Switch } from 'react-router-dom';
import { AuthRoute } from 'lanl-weblogin-oauth2';

import Main from './Main';
import { useEffect } from 'react';
import SearchResults from './SearchResults';

function PQD() {
  useEffect(() => {
    document.title = 'PQD';
  }, []);
  return (
    <Switch>
      <AuthRoute path='/app/home' component={Main} />
      <AuthRoute path='/app/search' component={SearchResults} />
    </Switch>
  );
}

export default PQD;
