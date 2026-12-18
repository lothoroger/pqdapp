import moment from 'moment';
import { Formik, Form } from 'formik';
import { Page } from './layouts';
// import SignatureBlock from '../components/forms/SignatureBlock/SignatureBlock';
// import UserSignature from '../components/forms/SignatureBlock/UserSignature';

import y from '../utils/yup';
import UserSignature from '../components/forms/SignatureBlock/UserSignature';

export default function TestSigPage(props) {

  const blankForm = {
    pqsme: {
      user: {},
      status: 'unassigned',
      date: moment(),
    }
  };

  const blankError = 'This field cannot be left blank';
  const validationSchema = {
    pqsme: y.object()
      .when('qsmeRequired', {
        is: true,
        then: y.object({
          comments: y.string()
            .when('qrl_valid', {
              is: 'No',
              then: y.string().required(blankError),
            }),
          date: y.date(),
          qrl_valid: y.string()
            .when('status', {
              is: 'assigned',
              then: y.string().required(blankError),
            }),
          status: y.string(),
          user: y.object({
            name: y.string(),
            group: y.string(),
            z_number: y.string().required(blankError),
          }),
        }),
      }),
  };

  return (
    <Page>
      <Formik
        initialValues={blankForm}
        validationSchema={validationSchema}
      >
        {(values, errors) => {
          <Form>
            <UserSignature
              value={values.pqsme}
            />
          </Form>;
        }}
      </Formik>
    </Page>
  );
}
