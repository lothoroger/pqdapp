import { Redirect, Switch } from 'react-router-dom';
import { AuthRoute } from 'lanl-weblogin-oauth2';
import PrintForm2033 from './Form2033Form/PrintForm2033';
import Form2033List from './Form2033List';
import Form2033Retired from './Form2033Retired';
import Form2033Issi from './Form2033Issi';
import Form2033Form from './Form2033Form/Form';
import Form2033 from './Form2033';
import MySoftware from './MySoftware';
import ES_Software from './ES_Software';
import SavedReports from '../Reports/SavedReports';
import ReportBuilder from '../Reports/ReportBuilder';
import ReportView from '../Reports/ReportView';

function Form2033s() {
  return (
    <Switch>
      <AuthRoute path={['/app/form2033/record/:id', '/app/form2033/new']} component={Form2033Form} />
      <AuthRoute path="/app/form2033/print/:id" component={PrintForm2033} />
      <AuthRoute path='/app/form2033/list' component={Form2033List} />
      <AuthRoute path='/app/form2033/retired' component={Form2033Retired} />
      <AuthRoute path='/app/form2033/safety' component={Form2033Issi} />
      <AuthRoute path='/app/form2033/mysoftware' component={MySoftware} />
      <AuthRoute path='/app/form2033/reports/saved' component={SavedReports} />
      <AuthRoute path='/app/form2033/reports/builder/:id' component={ReportBuilder} />
      <AuthRoute path='/app/form2033/reports/view/:id' component={ReportView} />
      <AuthRoute path='/app/form2033/reports/builder' component={ReportBuilder} />
      <AuthRoute path='/app/form2033/fac_eng_design' component={ES_Software} />
      <AuthRoute path="/app/form2033/:id" component={Form2033} />
      <Redirect to="/" />
    </Switch>
  );
}

export default Form2033s;
