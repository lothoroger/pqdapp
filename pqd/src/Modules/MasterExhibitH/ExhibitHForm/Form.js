// node modules
import { useSnackbar } from 'notistack';
import { Grid } from '@mui/material';
import { useState, useEffect } from 'react';
import { Form, Formik } from 'formik';
import cloneDeep from 'lodash.clonedeep';

// local modules
import PageTitle from '../../../components/PageTitle';
import UcniBanner from '../../../components/UcniBanner';
import FAIcon from '../../../images/icons';
import { Loader, Button, LinkButton } from '../../../components/controls';
import { InvalidFormMessage, SubmitButtons } from '../../../components/forms';
import { SignatureBlock } from '../../../components/formik';
import derivative from '../../../../src/images/derivative.png';

// utils
import ExhibitHAPI from '../ExhibitHAPI';
import { ExhibitHSchema } from './schema';
import yup from '../../../utils/yup';
import { IS_CURRENT_USER, IS_EXH_ADMIN, IS_TSME } from '../../../utils/helpers';
import {
  initializeForm,
  getLocks,
  getLinkId,
  getDisplayId,
  tsmeReset,
} from './helpers';
import ExhibitHPage from '../components/ExhibitHPage';
import MasterExHQNR from '../components/MasterExHQNR';
import AlertDialog from '../../../components/AlertDialog';
import FormContent from '../components/FormContent';
import ClausesDisplay from '../components/ClausesDisplay';
import { contructionQDComments } from './constants';

function ExhibitHForm(props) {
  const { id } = props.match.params;
  const { enqueueSnackbar } = useSnackbar();
  const [editMode, setEditMode] = useState(false);
  const [initialValues, setInitialValues] = useState(initializeForm());
  const [loading, setLoading] = useState(!!id);
  const [locks, setLocks] = useState(getLocks(initialValues));
  const [previousValues, setPreviousValues] = useState();
  const [submitted, setSubmitted] = useState(false);
  const [isFormWarningOpen, setIsFormWarningOpen] = useState(false);
  const [isIDWarningOpen, setIsIDWarningOpen] = useState(false);
  const [acceptWarning, setAcceptWarning] = useState('');
  const [savedClauses, setSavedClauses] = useState([]);
  let save_only = false;
  const masterExH = /master|M-/.test(window.location.href);
  initialValues.masterExH = masterExH;

  // fetch the specific record if one was specified
  useEffect(() => {
    async function getInitialValues() {
      if (id) {
        const { data, error } = await ExhibitHAPI.get(id);
        setLoading(false);

        if (error) {
          return enqueueSnackbar(error, { variant: 'error' });
        }

        const initialValues = initializeForm(data);
        setSavedClauses(data.clauses);
        setInitialValues(initialValues);
        setLocks(getLocks(initialValues));
      }
    }
    getInitialValues();
  }, [id, enqueueSnackbar]);

  // Handle submitting the form
  async function handleSubmit(values, formik) {
    // lock the form and save edit mode
    values.locked = !save_only;
    values.editMode = editMode;
    if (values.supplier_options.Contruction) {
      handleContructionSubmit(values);
    }
    let data, error;
    let newExbibit_H = false;

    if (values.id) {
      ({ data, error } = await ExhibitHAPI.update(values));
    } else {
      newExbibit_H = true;
      ({ data, error } = await ExhibitHAPI.add(values));
    }

    if (error) {
      return enqueueSnackbar(`Error: ${error}`, { variant: 'error' });
    }

    formik.setSubmitting(false);
    setEditMode(false);

    // Display a success message to the user
    if (save_only) {
      enqueueSnackbar(id ? `Saved Exhibit H: ${id}` : 'Saved Exhibit H', {
        variant: 'success',
      });
    } else {
      if (id) {
        enqueueSnackbar(
          values.masterExH
            ? `Approved Release of Master Exhibit H: ${id}`
            : `Approved Updated Exhibit H: ${id}`,
          {
            variant: 'success',
          }
        );
      } else {
        enqueueSnackbar('Approved: New Exhibit H', { variant: 'success' });
      }
    }

    // update the form
    const initialValues = initializeForm(data);
    setSavedClauses(data.clauses);
    setInitialValues(initialValues);
    setLocks(getLocks(initialValues));
    //  Add the ID to the URL if the entry is new
    if (newExbibit_H) {
      props.history.push(`/app/exhibit-h/form/${getLinkId(data)}`);
    }
    if (values.release) {
      props.history.push(`/app/exhibit-h/form/${getLinkId(data)}`);
    }
  }

  /**
   * Unlocks a form for editing
   */
  function unlockForEditing() {
    // clone these values so formik knows to update
    initialValues.release = false;
    const currentValues = cloneDeep(initialValues);
    const previousValues = cloneDeep(initialValues);

    currentValues.tsme = tsmeReset(currentValues);
    currentValues.locked = false;

    setEditMode(true);
    setInitialValues(currentValues);
    setLocks(getLocks(currentValues));
    setPreviousValues(previousValues);
  }

  /**
   * Unlocks a form for editing for Master Release
   */
  function unlockForEditingMasterRelease() {
    // clone these values so formik knows to update
    const currentValues = cloneDeep(initialValues);
    const previousValues = cloneDeep(initialValues);

    // unlock form and unassign pqsme
    currentValues.locked = false;
    currentValues.release = true;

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

  function handleIDWarning() {
    setIsIDWarningOpen(!isIDWarningOpen);
  }

  function handleIDConfirm(submitForm, event) {
    submitForm(event);
    setIsIDWarningOpen(false);
  }

  function handleContructionSubmit(values) {
    // If QD-02, QD-03, QD-09, QD-14, QD-15, QD-17, QD-19 comments starts with their constant
    // return values as normal
    // else add the constants to the start of the values
    values.ExH_Part1.qd_02_comments =
      values.ExH_Part1.qd_02_comments.startsWith(contructionQDComments.qd_02_comments)
        ? values.ExH_Part1.qd_02_comments
        : contructionQDComments.qd_02_comments + values.ExH_Part1.qd_02_comments;

    values.ExH_Part1.qd_03_comments =
    values.ExH_Part1.qd_03_comments.startsWith(contructionQDComments.qd_03_comments)
      ? values.ExH_Part1.qd_03_comments
      : contructionQDComments.qd_03_comments + values.ExH_Part1.qd_03_comments;

    values.ExH_Part1.qd_09_comments =
      values.ExH_Part1.qd_09_comments.startsWith(contructionQDComments.qd_09_comments)
        ? values.ExH_Part1.qd_09_comments
        : contructionQDComments.qd_09_comments + values.ExH_Part1.qd_09_comments;

    values.ExH_Part1.qd_14_comments =
      values.ExH_Part1.qd_14_comments.startsWith(contructionQDComments.qd_14_comments)
        ? values.ExH_Part1.qd_14_comments
        : contructionQDComments.qd_14_comments + values.ExH_Part1.qd_14_comments;

    values.ExH_Part1.qd_15_comments =
      values.ExH_Part1.qd_15_comments.startsWith(contructionQDComments.qd_15_comments)
        ? values.ExH_Part1.qd_15_comments
        : contructionQDComments.qd_15_comments + values.ExH_Part1.qd_15_comments;

    values.ExH_Part1.qd_17_comments =
      values.ExH_Part1.qd_17_comments.startsWith(contructionQDComments.qd_17_comments)
        ? values.ExH_Part1.qd_17_comments
        : contructionQDComments.qd_17_comments + values.ExH_Part1.qd_17_comments;

    values.ExH_Part1.qd_19_comments =
      values.ExH_Part1.qd_19_comments.startsWith(contructionQDComments.qd_19_comments)
        ? values.ExH_Part1.qd_19_comments
        : contructionQDComments.qd_19_comments + values.ExH_Part1.qd_19_comments;
  }

  return (
    <ExhibitHPage>
      <UcniBanner />
      <Grid container spacing={2}>
        <Grid item xs={4}>
          {!loading && (
            <PageTitle
              title={
                <>
                  {initialValues.masterExHId ? (
                    <div>{initialValues.masterExHId} Release: </div>
                  ) : null}
                  {initialValues.id
                    ? getDisplayId(initialValues)
                    : `New ${masterExH ? 'Master' : ''} Exhibit H Entry`}
                </>
              }
            />
          )}
        </Grid>

        {id && (
          <Grid
            container
            item
            xs={8}
            alignItems="center"
            justifyContent='flex-end'
            style={{ paddingLeft: '0' }}
          >
            {initialValues.procurement_type !== 'SD330' && !initialValues.masterExH &&
              id &&
              initialValues.pqd_type &&
              !editMode && (
                <Grid style={{ marginRight: '5px' }}>
                  <LinkButton
                    leftIcon="clipboard-check"
                    color="secondary"
                    to={`/app/acceptanceplan/form/${id}`}
                  >
                    Acceptance Plan
                  </LinkButton>
                </Grid>
            )}
            {initialValues.masterExHId && !initialValues.masterExH && (
              <Grid style={{ marginRight: '5px' }}>
                <LinkButton
                  leftIcon="eye"
                  color="secondary"
                  to={`/app/exhibit-h/${initialValues.masterExHId}`}
                >
                  Master Exhibit H
                </LinkButton>
              </Grid>
            )}
            {locks.form &&
              initialValues.masterExH &&
              (IS_EXH_ADMIN() ||
                ((IS_CURRENT_USER(initialValues.tsme?.user?.z_number) ||
                  initialValues?.masterExHQNR?.task_order_release === 'Yes') &&
                  IS_TSME())) && (
                <Grid style={{ marginRight: '5px' }}>
                  <Button
                    color="primary"
                    onClick={unlockForEditingMasterRelease}
                  >
                    <img
                      src={derivative}
                      width={'20px'}
                      height={'20px'}
                      style={{ marginRight: '5px', filter: 'invert(100%)' }}
                    />{' '}
                    Create Task Order/Release Exhibit H
                  </Button>
                </Grid>
            )}
            <Grid style={{ marginRight: '5px' }}>
              <LinkButton
                leftIcon="eye"
                color="secondary"
                to={`/app/exhibit-h/${id}`}
              >
                View Exhibit H
              </LinkButton>
            </Grid>
            <Grid>
              <LinkButton
                color="secondary"
                to={`/app/exhibit-h/print/${id}`}
                target="_"
              >
                <FAIcon icon="print" left />
                Print View
              </LinkButton>
            </Grid>
            <Grid container item xs={12} justifyContent={'flex-end'}>
              {locks.form &&
                IS_TSME() &&
                (IS_CURRENT_USER(initialValues.tsme?.user?.z_number) ||
                  IS_EXH_ADMIN()) && (
                  <Grid style={{ marginLeft: '5px', marginTop: '5px' }}>
                    <Button
                      leftIcon="edit"
                      color="secondary"
                      onClick={unlockForEditing}
                    >
                      Edit
                    </Button>
                  </Grid>
              )}
            </Grid>
          </Grid>
        )}
      </Grid>

      {loading && <Loader />}
      {!loading && (
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          enableReinitialize
          validationSchema={() => (save_only ? yup.object() : ExhibitHSchema)}
        >
          {({ values, errors, isSubmitting, touched, submitForm }) => {
            console.log('VALUES', values);
            console.log('ERRORS', errors);
            // console.log('TOUCHED', touched);
            function handleProcType(e) {
              if (
                initialValues.procurement_type !== e.target.value &&
                e.target.value !== undefined &&
                initialValues.status === 'Approved'
              ) {
                setAcceptWarning(
                  'the QA Program the subcontractor will use for the procurement'
                );
                setIsFormWarningOpen(true);
              }
            }

            function handleSupplierOptions() {
              Object.keys(initialValues.supplier_options).forEach((key) => {
                if (
                  initialValues.supplier_options[key] !==
                    !values.supplier_options[key] &&
                  initialValues.status === 'Approved'
                ) {
                  setAcceptWarning('what the subcontractor will provide');
                  setIsFormWarningOpen(true);
                }
              });
            }

            return (
              <>
                <AlertDialog
                  title={'Warning'}
                  content={`Changing 
                  ${acceptWarning} will change what acceptance forms are displayed`}
                  open={isFormWarningOpen}
                  onAccept={() => setIsFormWarningOpen(false)}
                  acceptText="Close"
                  cancelText=""
                />
                <AlertDialog
                  title={'Warning'}
                  content={
                    <>
                      Editing the Procurement ID will not trigger a new
                      revision. Other form changes must be applied to apply a
                      new revision number.
                    </>
                  }
                  open={isIDWarningOpen}
                  onClose={handleIDWarning}
                  onAccept={() => handleIDConfirm(submitForm)}
                  acceptText="Confirm"
                  cancelText="Cancel"
                />
                <Form style={{ marginTop: '4px' }}>
                  {initialValues.masterExH && (
                    <MasterExHQNR
                      value={values.masterExHQNR}
                      parentValues={values}
                      name={'masterExHQNR'}
                      disabled={locks.form}
                      savedClauses={savedClauses}
                      handleProcType={handleProcType}
                      handleSupplierOptions={handleSupplierOptions}
                    />
                  )}
                  <FormContent
                    disabled={locks.form}
                    values={values}
                    initialValues={initialValues}
                    handleProcType={handleProcType}
                    handleSupplierOptions={handleSupplierOptions}
                  />
                  <ClausesDisplay
                    savedClauses={savedClauses}
                    values={values}
                    initialValues={initialValues}
                  />
                  {IS_TSME() && locks.form && (
                    <SignatureBlock
                      buttonText="Submit"
                      name="tsme"
                      variant="green"
                      value={values.tsme}
                      searchProps={{
                        disabled: locks.form,
                      }}
                      title="P-Technical Subject Matter Expert"
                      userField="search"
                    ></SignatureBlock>
                  )}
                  <SubmitButtons
                    editMode={Boolean(editMode)}
                    locked={locks.form}
                    isSubmitting={isSubmitting}
                    onCancel={cancelEdit}
                    onSave={
                      !locks.form
                        ? (event) => {
                            save_only = true;
                            submitForm(event);
                          }
                        : null
                    }
                    saveOnlyException={values.release}
                    onSubmit={(event) => {
                      setSubmitted(true);
                      save_only = false;
                      if (initialValues.status === 'Approved') {
                        handleIDWarning();
                      } else {
                        submitForm(event);
                      }
                    }}
                  />
                  {submitted && <InvalidFormMessage errors={errors} />}
                </Form>
              </>
            );
          }}
        </Formik>
      )}
    </ExhibitHPage>
  );
}

export default ExhibitHForm;
