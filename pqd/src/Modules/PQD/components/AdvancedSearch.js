import { useState } from 'react';
import { Paper } from '@mui/material';
import { Formik, Form } from 'formik';

import PageTitle from '../../../components/PageTitle';
import { Button } from '../../../components/controls';
// import { FormFeedback } from '../../../components/forms';
import {
  CheckboxGroup,
  DatePicker,
  ProjectSelect,
  TASelect,
  TextField,
} from '../../../components/formik';

// import EntryAPI from '../../Entries/EntryAPI';

const blankForm = {
  description: '',
  end_date: '',
  id: '',
  ml: {
    'ML-1': false,
    'ML-2': false,
    'ML-3': false,
    'ML-4': false,
  },
  mel_number: '',
  project: '',
  qrld: {
    'QRL-1': false,
    'QRL-2': false,
    'QRL-3': false,
  },
  start_date: '',
  ta: '',
};

/**
 * Form for advanced searching (reporting?)
 */
function AdvancedSearch(props) {
  const { show = true } = props;
  // const [errorMsg, setErrorMsg] = useState();
  const [initialValues, setInitialValues] = useState(blankForm);

  async function handleSubmit(values) {
    props.onSubmit();

    // const { data, error } = await EntryAPI.advancedSearch(values);

    // if (error) {
    //   return setErrorMsg(error);
    // }

    // props.setResults(data);
    setInitialValues(values);
  }

  // don't show unless specified
  if (!show) {
    return null;
  }

  return (
    <div style={{ marginBottom: '32px' }}>
      <PageTitle title='Advanced Search' />
      {/* <FormFeedback error={errorMsg} /> */}
      <Formik
        onSubmit={handleSubmit}
        initialValues={initialValues}
        enableReinitialize
      >
        {({ values, errors, touched, isSubmitting, setFieldValue }) => {
          // console.log('VALUES', values);
          // console.log('ERRORS', errors);
          // console.log('TOUCHED', touched);

          return (
            <Paper style={{ padding: '16px' }}>
              <Form>
                <TextField
                  label='QRL Determination #'
                  name='id'
                  placeholder='ie. QRL-2020-123'
                  style={{ maxWidth: '200px' }}
                />
                <CheckboxGroup
                  inline={false}
                  label='QRL Determination'
                  name='qrld'
                  options={['QRL-1', 'QRL-2', 'QRL-3']}
                />
                <TextField
                  label='Description'
                  name='description'
                />
                <TASelect
                  label='Location'
                  name='ta'
                  style={{ maxWidth: '170px' }}
                />
                <ProjectSelect
                  label='Project'
                  name='project'
                  style={{ maxWidth: '500px' }}
                />
                <DatePicker
                  label='Date Entered Range Start'
                  name='start_date'
                />
                <DatePicker
                  label='Date Entered Range End'
                  name='end_date'
                />
                <CheckboxGroup
                  inline={false}
                  label='Management Level'
                  name='ml'
                  options={['ML-1', 'ML-2', 'ML-3', 'ML-4']}
                />
                <TextField
                  label='MEL Number'
                  name='mel_number'
                  placeholder='ie. MEL-2020-123'
                  style={{ maxWidth: '200px' }}
                />
                <Button
                  color='primary'
                  type='submit'
                  leftIcon='search'
                >
                  Search
                </Button>
              </Form>
            </Paper>
          );
        }}
      </Formik>
    </div>
  );
}

export default AdvancedSearch;
