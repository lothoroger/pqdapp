import { useSnackbar } from 'notistack';
import { useState, useEffect } from 'react';
import { Form, Formik } from 'formik';
import cloneDeep from 'lodash.clonedeep';
import yup from '../../../utils/yup';
import { TextArea, TextField, RadioButtonGroup, SignatureBlock } from '../../../components/formik';
import PageTitle from '../../../components/PageTitle';
import UcniBanner from '../../../components/UcniBanner';
import { initializeForm, getLocks, getLinkId } from './helpers';
import { ExhibitHclauseSchema } from './schema';
import ExhibitHAPIClause from '../ExhibitHClauseAPI';
import { InvalidFormMessage, SubmitButtons } from '../../../components/forms';
import { IS_EXH_ADMIN } from '../../../utils/helpers';
import { Loader, Button } from '../../../components/controls';
import ExhibitHPage from '../../ExhibitH/components/ExhibitHPage';

function ExhibitHClauseForm(props) {
  const { id } = props.match.params;
  const { enqueueSnackbar } = useSnackbar();
  const [editMode, setEditMode] = useState(false);
  const [initialValues, setInitialValues] = useState(initializeForm());
  const [loading, setLoading] = useState(!!id);
  const [locks, setLocks] = useState(getLocks(initialValues));
  const [previousValues, setPreviousValues] = useState();
  const [submitted, setSubmitted] = useState(false);

  let newExbibit_HQC = false;
  let saveonly = false;

  useEffect(() => {
    async function getInitialValues() {
      if (id) {
        const { data, error } = await ExhibitHAPIClause.get(id);
        setLoading(false);
        setEditMode(true);

        if (error) {
          return enqueueSnackbar(error, { variant: 'error' });
        }

        const initialValues = initializeForm(data);
        setInitialValues(initialValues);
        setLocks(getLocks(initialValues));
      }
    }
    getInitialValues();
  }, [id, enqueueSnackbar]);

  async function handleSubmit(values, formik) {
    // lock the form and save edit mode
    let data, error;
    values.locked = !saveonly;
    values.editMode = editMode;

    if (values.id) {
      ({ data, error } = await ExhibitHAPIClause.update(values));
    } else if (!data) {
      newExbibit_HQC = true;
      ({ data, error } = await ExhibitHAPIClause.add(values));
    }

    if (error) {
      return enqueueSnackbar(error.message, { variant: 'error' });
    }

    if (values.id) {
      setEditMode(true);
      enqueueSnackbar('Updated ExhibitH Clause', { variant: 'success' });
    } else {
      enqueueSnackbar('Added New ExhibitH Clause', { variant: 'success' });
    }

    formik.setSubmitting(false);

    // update the form
    const initialValues = initializeForm(data);
    setInitialValues(initialValues);
    setLocks(getLocks(initialValues));

    //  Add the ID to the URL if the entry is new
    if (newExbibit_HQC) {
      props.history.push(`/app/exhibit-hqc/form/${getLinkId(data)}`);
    }
  }
  /**
   * Unlocks a form for editing
   */
  function unlockForEditing() {
  // clone these values so formik knows to update
    const currentValues = cloneDeep(initialValues);
    const previousValues = cloneDeep(initialValues);

    // unlock form and unassign pqsme
    currentValues.locked = false;

    setEditMode(true);
    setInitialValues(currentValues);
    setLocks(getLocks(currentValues));
    setPreviousValues(previousValues);
  }
  /**
 *  Cancels an edit and restores previous values
 */
  function cancelEdit() {
    setEditMode(false);
    setInitialValues(previousValues);
    setLocks(getLocks(previousValues));
  }

  return (
    <ExhibitHPage>
      <UcniBanner />
      <PageTitle title={initialValues.qc || 'New Exhibit-H Entry'}
        rightSide={IS_EXH_ADMIN() && locks.form && (
          <Button
            leftIcon='edit'
            color='secondary'
            onClick={unlockForEditing}
          >
            Edit
          </Button>
        )}
      />

      {loading ? (
        <Loader />
      ) : (
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          enableReinitialize
          validationSchema={() =>
            saveonly ? yup.object() : ExhibitHclauseSchema
          }
        >
          {({ values, isSubmitting, submitForm, errors }) => {
            return (
              <Form>
                <RadioButtonGroup
                  disabled={locks.form}
                  label="Select ExhibitH QC status:"
                  name="activated"
                  display="block"
                  options={['Active', 'Inactive']}
                />
                <TextField disabled={locks.form} label="QC" name="qc" />
                <TextField disabled={locks.form} label="Title" name="title" />
                <TextArea
                  disabled={locks.form}
                  label="Description"
                  name="description"
                />
                {locks.form && IS_EXH_ADMIN() && (
                    <SignatureBlock
                      buttonText='Submit'
                      disabled={locks.returned}
                      name='user'
                      value={values.user}
                      searchProps={{
                        disabled: locks.form || locks.returned,
                        role: 'admin',
                      }}
                      title='Last Updated by Admin'
                      userField='select'
                    ></SignatureBlock>
                )}
                {IS_EXH_ADMIN() &&
                <SubmitButtons
                  editMode={editMode}
                  locked={locks.form}
                  isSubmitting={isSubmitting}
                  onCancel={cancelEdit}
                  onSave={(event) => {
                    saveonly = true;
                    submitForm(event);
                  }}
                  onSubmit={(event) => {
                    setSubmitted(true);
                    saveonly = false;
                    submitForm(event);
                  }}
                />}
                {submitted && saveonly && (
                  <InvalidFormMessage errors={errors} />
                )}
              </Form>
            );
          }}
        </Formik>
      )}
    </ExhibitHPage>
  );
}

export default ExhibitHClauseForm;
