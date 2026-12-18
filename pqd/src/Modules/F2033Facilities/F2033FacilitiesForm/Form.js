import { useSnackbar } from 'notistack';
import { useState, useEffect } from 'react';
import { Form, Formik } from 'formik';
import cloneDeep from 'lodash.clonedeep';
import yup from '../../../utils/yup';
import {
  TextField,
  RadioButtonGroup,
  SignatureBlock,
} from '../../../components/formik';
import PageTitle from '../../../components/PageTitle';
import UcniBanner from '../../../components/UcniBanner';
import { initializeForm, getLocks, getLinkId } from './helpers';
import { FacilitiesSchema } from './schema';
import F2033FacilitiesAPI from '../F2033FacilitiesAPI';
import { InvalidFormMessage, SubmitButtons } from '../../../components/forms';
import { IS_F2033_ADMIN } from '../../../utils/helpers';
import { Loader, Button } from '../../../components/controls';
import Form2033Page from '../../Form2033/components/Form2033Page';

function F2033FacilitiesForm(props) {
  const { id } = props.match.params;
  const { enqueueSnackbar } = useSnackbar();
  const [editMode, setEditMode] = useState(false);
  const [initialValues, setInitialValues] = useState(initializeForm());
  const [loading, setLoading] = useState(!!id);
  const [locks, setLocks] = useState(getLocks(initialValues));
  const [previousValues, setPreviousValues] = useState();
  const [submitted, setSubmitted] = useState(false);

  let newFacility = false;
  let saveonly = false;

  useEffect(() => {
    async function getInitialValues() {
      if (id) {
        const { data, error } = await F2033FacilitiesAPI.get(id);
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
      ({ data, error } = await F2033FacilitiesAPI.update(values));
    } else if (!data) {
      newFacility = false;
      ({ data, error } = await F2033FacilitiesAPI.add(values));
    }

    if (error) {
      return enqueueSnackbar(error.message, { variant: 'error' });
    }

    if (values.id) {
      setEditMode(true);
      enqueueSnackbar('Updated Facility', { variant: 'success' });
    } else {
      enqueueSnackbar('Added New Facility', { variant: 'success' });
    }

    formik.setSubmitting(false);

    // update the form
    const initialValues = initializeForm(data);
    setInitialValues(initialValues);
    setLocks(getLocks(initialValues));

    //  Add the ID to the URL if the entry is new
    if (newFacility) {
      props.history.push(`/app/f2033/facilities/${getLinkId(data)}`);
    }
  }
  /**
   * Unlocks a form for editing
   */
  function unlockForEditing() {
    // clone these values so formik knows to update
    const currentValues = cloneDeep(initialValues);
    const previousValues = cloneDeep(initialValues);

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
    <Form2033Page>
      <UcniBanner />
      <PageTitle
        title={initialValues.label || 'New Facility Entry'}
        rightSide={
          IS_F2033_ADMIN() &&
          locks.form && (
            <Button
              leftIcon="edit"
              color="secondary"
              onClick={unlockForEditing}
            >
              Edit
            </Button>
          )
        }
      />

      {loading ? (
        <Loader />
      ) : (
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          enableReinitialize
          validationSchema={() =>
            saveonly ? yup.object() : FacilitiesSchema
          }
        >
          {({ values, isSubmitting, submitForm, errors }) => {
            return (
              <Form>
                <RadioButtonGroup
                  disabled={locks.form}
                  label="Select Facility status:"
                  name="status"
                  display="block"
                  options={['Active', 'Inactive']}
                />
                <TextField disabled={locks.form} label="Facility" name="label" />
                {locks.form && IS_F2033_ADMIN() && (
                  <SignatureBlock
                    buttonText="Submit"
                    disabled={locks.returned}
                    name="user"
                    value={values.user}
                    searchProps={{
                      disabled: locks.form || locks.returned,
                      role: 'admin',
                    }}
                    title="Last Updated by F2033 Admin"
                    userField="select"
                  ></SignatureBlock>
                )}
                {IS_F2033_ADMIN() && (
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
                  />
                )}
                {submitted && saveonly && (
                  <InvalidFormMessage errors={errors} />
                )}
              </Form>
            );
          }}
        </Formik>
      )}
    </Form2033Page>
  );
}

export default F2033FacilitiesForm;
