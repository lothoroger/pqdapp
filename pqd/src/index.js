import ReactDOM from 'react-dom';
import { ThemeProvider } from '@mui/material/styles';
import { AuthRoute, AuthAPI } from 'lanl-weblogin-oauth2';
import { Redirect, BrowserRouter, Route, Switch } from 'react-router-dom';

import App from './App';
import Err from './pages/Err';
import config from './api/config';
import theme from './utils/muiLanlTheme';
import * as serviceWorker from './serviceWorker';
import SnackbarProvider from './components/CustomSnackbarProvider';

AuthAPI.setConfig({
  appRoles: config.app.roles,
  loginUrl: config.api.loginUrl,
  logoutUrl: config.api.logoutUrl,
  verifyUrl: config.api.verifyUrl,
}).then(() => {
  ReactDOM.render(
    <ThemeProvider theme={theme}>
      <SnackbarProvider>
        <BrowserRouter>
          <Switch>
            <AuthRoute path='/app' component={App} />
            <Route path='/error' component={Err} />
            <Redirect to='/app/home' />
          </Switch>
        </BrowserRouter>
      </SnackbarProvider>
    </ThemeProvider>,
    document.getElementById('root')
  );
});

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister();
