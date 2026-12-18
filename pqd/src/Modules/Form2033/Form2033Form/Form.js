// node modules
import { useSnackbar } from 'notistack';
import { makeStyles } from 'tss-react/mui';
import { Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Grid, Tooltip, Typography } from '@mui/material';
import { useState, useEffect } from 'react';
import { Form, Formik } from 'formik';
import cloneDeep from 'lodash.clonedeep';

// local modules
import PageTitle from '../../../components/PageTitle';
import UcniBanner from '../../../components/UcniBanner';
import { InvalidFormMessage } from '../../../components/forms/';
import { Loader, Button, LinkButton } from '../../../components/controls';
import SubmitButtons from '../components/SubmitButtons';
import {
  RadioButtonGroup,
  TextArea,
  SignatureBlock,
  CheckboxGroup,
} from '../../../components/formik';
import toolTipIcon from '../../../images/tooltip_icon.png';

import NotLTCC from '../components/NotLTCC';

import { es_software, ulda_type } from './constants';
// utils
import yup from '../../../utils/yup';
import Form2033API from '../Form2033API';
import Form2033Page from '../components/Form2033Page';
import { Form2033Schema, RlmSchema, SmeSchema, UldaSchema } from './schema';
import {
  blankValues,
  getLocks,
  getLinkId,
  getDisplayId,
  resetForm,
  initializeForm,
  softwareGradeSummary,
  softwareGrading,
  softwareRisk,
  smeReassignment,
} from './helpers';
import {
  IS_F2033_EDITOR,
  IS_F2033_ADMIN,
  IS_CURRENT_USER,
  IS_SME,
} from '../../../utils/helpers';
import AlertDialog from '../../../components/AlertDialog';
import Alert from '../../../components/Alert';
import Description from '../components/Description';
import GeneralCriteria from '../components/GeneralCriteria';
import Rejection from '../components/Rejection';
import entryMap from '../components/Entrymap';
import FAIcon from '../../../images/icons';

const useStyles = makeStyles()((theme) => ({
  section: {
    border: '1px solid grey',
    padding: '1rem',
    borderRadius: '10px',
    marginTop: '10px',
    marginBottom: '10px',
  },
  subSection: {
    border: '1px solid lightgrey',
    padding: '1rem',
    borderRadius: '10px',
    marginTop: '10px',
    marginBottom: '10px',
  },
  sectionHeader: {
    marginLeft: '15px',
    marginTop: '20px',
  },
  questionHeader: {
    borderBottom: '1px solid grey',
    marginBottom: '20px',
    color: '#000f7e',
  },
  questionSubHeader: {
    color: 'black',
    margin: '0',
  },
}));

function Form2033Form(props) {
  const { id } = props.match.params;
  const { enqueueSnackbar } = useSnackbar();
  const [editMode, setEditMode] = useState(false);
  const [initialValues, setInitialValues] = useState(initializeForm());
  const [previousValues, setPreviousValues] = useState();
  const [loading, setLoading] = useState(!!id);
  const [locks, setLocks] = useState(getLocks(initialValues));
  const [submitted, setSubmitted] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const [revisionAlertWarningOpen, setRevisionAlertWarningOpen] = useState(false);
  const [revisionAlertMessage, setRevisionAlertMessage] = useState('');
  const [labelsState, setLabelsState] = useState('');
  const { classes } = useStyles();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [revertDialogOpen, setRevertDialogOpen] = useState(false);
  let saveonly = false;

  useEffect(() => {
    async function getInitialValues() {
      if (id) {
        const { data, error } = await Form2033API.get(id);
        setLoading(false);
        setEditMode(false);

        if (error) {
          return enqueueSnackbar(`Error: ${error}`, { variant: 'error' });
        }
        const initialValues = initializeForm(data);
        setInitialValues(initialValues);
        setLocks(getLocks(initialValues));
      }
    }

    getInitialValues();
    document.title = id ? `${id}` : 'New F2033';
  }, [id, enqueueSnackbar]);

  async function handleSubmit(values, formik) {
    // lock the form and save edit mode

    let data, error;
    values.locked = !saveonly;
    values.editMode = editMode;

    let newForm2033 = false;

    if (values.id) {
      ({ data, error } = await Form2033API.update(values));
    } else {
      newForm2033 = true;
      ({ data, error } = await Form2033API.add(values));
    }

    if (error) {
      return enqueueSnackbar(`Error: ${error}`, { variant: 'error' });
    }

    if (values.id) {
      setEditMode(false);

      enqueueSnackbar('Updated Form 2033', { variant: 'success' });
    } else {
      enqueueSnackbar('Added New Form 2033', { variant: 'success' });
    }

    formik.setSubmitting(false);
    setEditMode(false);

    // update the form
    const initialValues = initializeForm(data);

    setInitialValues(initialValues);
    setLocks(getLocks(initialValues));

    //  Add the ID to the URL if the entry is new
    if (newForm2033) {
      props.history.push(`/app/form2033/record/${getLinkId(data)}`);
    }
  }

  function unlockForEditing(lock = 'form') {
    // clone these values so formik knows to update
    const currentValues = cloneDeep(initialValues);
    const previousValues = cloneDeep(initialValues);

    if (
      currentValues.status === 'Completed' &&
      currentValues.legacy === 'Yes'
    ) {
      currentValues.legacy = 'No';
      currentValues.legacyCompleted = 'Yes';
    }

    if (lock === 'softwareowner') {
      currentValues.softwareowner = {
        ...initialValues.softwareowner,
        status: 'assigned',
      };
    } else if (lock === 'rlm') {
      currentValues.rlm = {
        ...initialValues.rlm,
        status: 'assigned',
        valid_2033: ''
      };
    } else if (lock === 'ulda') {
      currentValues.ulda = {
        ...initialValues.ulda,
        status: 'assigned',
        valid_2033: ''
      };
    } else if (lock === 'sme') {
      currentValues.sme = {
        ...initialValues.sme,
        status: 'unassigned',
        valid_2033: ''
      };
    } else {
      currentValues.softwareowner = {
        ...initialValues.softwareowner,
        status: 'unassigned',
      };
      currentValues.rlm = {
        ...initialValues.rlm,
        status: 'unassigned',
        valid_2033: ''
      };
      currentValues.ulda = {
        ...initialValues.ulda,
        status: 'unassigned',
        valid_2033: ''
      };
      currentValues.sme = {
        ...initialValues.sme,
        status: 'unassigned',
        valid_2033: ''
      };
      currentValues.status = 'Pending';
      currentValues.locked = false;
    }

    setEditMode(true);

    setInitialValues(currentValues);
    setLocks({ ...getLocks(currentValues), [lock]: false });
    setPreviousValues(previousValues);
  }

  function cancelEdit() {
    setEditMode(false);
    setInitialValues(previousValues);
    setLocks(getLocks(previousValues));
  }

  async function deleteRecord() {
    initialValues.locked = !saveonly;
    initialValues.editMode = editMode;
    setDeleteDialogOpen(true);
    if (initialValues.id) {
      if (deleteDialogOpen) {
        initialValues.deleted = 'Yes';
        await Form2033API.update(initialValues);
        setIsDeleted(true);
        enqueueSnackbar(`Deleted Record ${initialValues.id} Form 2033`, {
          variant: 'success',
        });
        setDeleteDialogOpen(false);
      }
    }
  }

  async function revertChanges() {
    initialValues.revertRecord = true;
    const { data, error } = await Form2033API.update(initialValues);
    if (error) {
      return enqueueSnackbar(`Error: ${error}`, { variant: 'error' });
    }
    enqueueSnackbar(`Reverted Record: ${data.id}`, {
      variant: 'success',
    });
    // update the form

    const restForm = initializeForm(data);
    setInitialValues(restForm);
    setLocks(getLocks(restForm));
    setRevertDialogOpen(false);
  }

  return (
    <Form2033Page>
      <UcniBanner />
      {(initialValues.status === 'Deleted' || isDeleted) && (
        <Typography style={{ textAlign: 'center' }} variant="h4">
          Form 2033 Deleted: {id}
        </Typography>
      )}
      {initialValues.status !== 'Deleted' && !isDeleted && !loading && (
        <Grid container spacing={2}>
          <Grid item xs={4}>
            <PageTitle
              title={
                initialValues.id
                  ? getDisplayId(initialValues)
                  : 'New Form 2033 Entry'
              }
            />
          </Grid>
          {id && !loading && (
            <Grid
              container
              item
              xs={8}
              alignItems="center"
              justifyContent="flex-end"
            >
              <Grid style={{ marginRight: '5px' }}>
                <LinkButton
                  leftIcon="eye"
                  color="secondary"
                  to={`/app/form2033/${id}`}
                >
                  View Form 2033
                </LinkButton>
              </Grid>
              {locks.form && (
                <>
                  {initialValues.legacy !== 'Yes' && initialValues?.rfp !== 'Yes' && (
                    <Grid style={{ marginRight: '5px' }}>
                      <LinkButton
                        color="secondary"
                        to={`/app/form2033/print/${id}`}
                        target="_"
                      >
                        <FAIcon icon="print" left />
                        Print Current
                      </LinkButton>
                    </Grid>
                  )}
                  {(IS_CURRENT_USER(
                    initialValues.softwareowner.user.z_number
                  ) ||
                    IS_F2033_EDITOR() ||
                    IS_CURRENT_USER(initialValues.rlm.user.z_number)) && (
                      <Grid style={{ marginRight: '5px' }}>
                        <Button
                          leftIcon="edit"
                          color="secondary"
                          onClick={unlockForEditing}
                        >
                          Edit
                        </Button>
                      </Grid>
                  )}
                </>
              )}
              {((!editMode && !locks.form) ||
                (initialValues.status !== 'Completed' && locks.form)) &&
                initialValues.isCompleted &&
                (IS_CURRENT_USER(initialValues.rlm.user.z_number) ||
                  IS_CURRENT_USER(initialValues.softwareowner.user.z_number) ||
                  IS_F2033_EDITOR()) && initialValues.rfp !== 'Yes' && (
                  <Grid style={{ marginRight: '5px' }}>
                    <Button
                      leftIcon="arrow-left"
                      color="warning"
                      onClick={() => {
                        setRevertDialogOpen(true);
                      }}
                    >
                      Revert
                    </Button>
                    <AlertDialog
                      open={revertDialogOpen}
                      onClose={() => {
                        setRevertDialogOpen(false);
                      }}
                      onAccept={revertChanges}
                      title={
                        <>
                          <Alert variant="warning">
                            <div>
                              WARNING: Reverting changes cannot be undone
                            </div>
                          </Alert>
                          Do you want to erase all changes and revert back to
                          the last &ldquo;Completed&rdquo; state of the form?
                        </>
                      }
                    />
                  </Grid>
              )}
              {IS_F2033_ADMIN() && (
                <Grid style={{ marginLeft: '20px' }}>
                  <Button
                    leftIcon="trash"
                    color="error"
                    onClick={deleteRecord}
                  >
                    Delete
                  </Button>
                  <AlertDialog
                    open={deleteDialogOpen}
                    onClose={() => {
                      setDeleteDialogOpen(false);
                    }}
                    onAccept={deleteRecord}
                    title="Delete Record?"
                  />{' '}
                </Grid>
              )}
            </Grid>
          )}
        </Grid>
      )}
      {loading && <Loader />}
      {initialValues.status !== 'Deleted' && !isDeleted && !loading && (
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          enableReinitialize
          validationSchema={() => (saveonly ? yup.object() : Form2033Schema)}
        >
          {({
            values,
            errors,
            isSubmitting,
            touched,
            setFieldValue,
            submitForm,
          }) => {
            console.log('VALUES', values);
            console.log('ERRORS', errors);
            // console.log('TOUCHED', touched);

            softwareGrading(values);
            softwareRisk(values);
            resetForm(values);
            smeReassignment(values);

            // White list of revisionable fields
            const whiteList = [
              'esm_software_id',
              'esm_management_level',
              'esm_ssc_status',
              'rfp',
              'software_designation',
              'software_name',
              'software_type',
              'sqa',
              'srl',
            ];

            // Opens & closes the Revision Dialog upon submit
            function handleWarning() {
              setRevisionAlertWarningOpen(!revisionAlertWarningOpen);
            }

            // Submits via the dialog message
            function handleConfirm(submitForm, event) {
              submitForm(event);
              setRevisionAlertWarningOpen(false);
            }

            // This checks if there is a nested value for the whileList fields
            const valueHandler = (valueStatus, fieldName) => {
              return valueStatus[fieldName] === undefined
                ? valueStatus.not_ltcc[`${fieldName}`]
                : valueStatus[fieldName];
            };

            // For building TAs we need to check the lengths and the ids for changes
            // Then set the isRev true and push building tas to whiteList
            const initialTas = initialValues?.not_ltcc?.building_tas;
            const finalTas = values?.not_ltcc.building_tas;
            if (initialTas?.length !== finalTas.length) {
              values.isRev = true;
              whiteList.push('building_tas');
            }

            for (let i = 0; i < initialTas?.length; i++) {
              if (initialTas[i]?.id !== finalTas[i]?.id) {
                values.isRev = true;
                whiteList.push('building_tas');
              }
            }

            // For FOD loop over the keys and filter for only the true values
            // Then join them and compare the strings and push FOD to the whiteList
            const initialFOD = Object.keys(initialValues?.not_ltcc.fod).filter((key) => initialValues.not_ltcc.fod[key]).join('');
            const finalFOD = Object.keys(values?.not_ltcc.fod).filter((key) => values.not_ltcc.fod[key]).join('');
            if (initialFOD !== finalFOD) {
              values.isRev = true;
              whiteList.push('fod');
            }

            // This checks the initialValues against values
            // Then sets isRev and status of the record
            // Else isRev is false and submits will go straight to completed again
            if (whiteList.some(
              (fieldName) => valueHandler(initialValues, fieldName) !== valueHandler(values, fieldName)
            ) && values.isCompleted) {
              values.isRev = true;
              values.status = 'Pending';
            } else {
              values.isRev = false;
            }

            // Creates a labels array and checks if a value changed and pushes the label
            // Then sets the revision alert message for the warning
            const labels = [];
            function handleRevisionAlert(fieldName, label) {
              if (valueHandler(initialValues, fieldName) !== valueHandler(values, fieldName)) {
                labels.push(label);
                setLabelsState(
                  labels.length > 0 ? labels.join(', ') : labels[0]
                );
                setRevisionAlertMessage(
                  `Changing ${labelsState}, will result in a new revision and approval process`
                );
              }
            }

            // Loops through the white list to check the values and display label via the entry map
            whiteList.forEach((fieldName) =>
              handleRevisionAlert(fieldName, entryMap[fieldName])
            );

            // This is a check for if a ULDA is required so we don't have to do this in multiple places
            if (
              !values.ltcc &&
              ((values.software_type !== 'CC' &&
                values.software_type !== '' &&
                values.not_ltcc.sqa === 'P1040') ||
                  (values.not_ltcc.sqa === 'STD_342'))
            ) {
              values.isULDA = true;
            } else {
              values.isULDA = false;
            }

            if (
              values.software_type === 'RS' ||
              values.software_type === 'CC'
            ) {
              values.not_ltcc.software_risk.SRL1a = false;
              values.not_ltcc.software_risk.SRL1b = false;
              values.not_ltcc.software_risk.SRL2a = false;
              values.not_ltcc.software_risk.SRL2b = false;
            }

            const disablerRLM = () => {
              if (values.status === 'Pending' && locks.form) {
                return true;
              }
              if (values.rlm.status !== 'unassigned' && locks.form) {
                return true;
              }
              if (locks.form && values.legacy === 'Yes') {
                return true;
              }
            };

            const disablerULDA = () => {
              if (values.status === 'Pending' && locks.form) {
                return true;
              }
              if (values.ulda.status !== 'unassigned' && locks.form) {
                return true;
              }
              if (values.ulda.status === 'unassigned' && locks.form && values.status === 'RLM Reviewing') {
                return true;
              }
              if (locks.form && values.legacy === 'Yes') {
                return true;
              }
            };

            // The conditions for this warning showing are complex.
            // This function handles it and just returns the result for the render
            const smeWarning = () => {
              if (
                values.not_ltcc.sqa === 'STD_342' && values.status === 'SME Reviewing'
              ) {
                if (
                  values.not_ltcc.esm_management_level === 'ML-3' &&
                  ((values.software_type !== 'RS' &&
                    values.software_type !== 'CC' &&
                    values.software_type !== '') ||
                    values.srl === '1' ||
                    values.srl === '2')
                ) {
                  return true;
                }
                if (
                  values.not_ltcc.esm_management_level === 'ML-4' &&
                  values.software_type !== 'CC' &&
                  values.software_type !== ''
                ) {
                  return true;
                }
              }
              return false;
            };

            // Changes the text submit button based on various conditions
            const submitTextChanger = () => {
              if (
                // Meta only change Approve button condition when isCompleted is true
                values.isCompleted &&
                !values.isRev &&
                !values.save_only_rev &&
                !values.rejected
              ) {
                return 'Submit';
              }
              if (
                !values.ltcc &&
                values.legacy !== 'Yes'
              ) {
                return 'Submit';
              }
              if (values.legacy === 'Yes') {
                return 'Submit Legacy Form 2033';
              }
            };

            // The conditions for when to show non-ltcc signature blocks are complex.
            // This function handles it and just returns the result for the render
            const signatureBlockDisplayHandler = () => {
              // All cases require this outer check
              if (!values.ltcc && values.rfp !== 'Yes') {
                // Case: New record
                if (!values.isCompleted && !values.locked) {
                  return true;
                }
                // Case: completed record that has been reopened.
                // AND revisionable content is detected while editing
                // OR from a previous save only submit
                if (values.isCompleted && !values.locked && (values.isRev || values.save_only_rev)) {
                  return true;
                }
                // Case: SME is unlocked for reassignment
                if (!locks.sme) {
                  return true;
                }
                // Case: Locked Record shows the approvals when locked
                if (values.locked) {
                  return true;
                }
              }
            };

            // canReassign checks for signature status approved and record status completed so any one can reassign
            const canReassignSignatureBlock = () => {
              return (
                values.status === 'Completed' &&
                (IS_CURRENT_USER(values.rlm.user.z_number) ||
                  IS_CURRENT_USER(values.softwareowner.user.z_number) ||
                  IS_F2033_EDITOR())
              );
            };

            return (
              <>
                <Dialog
                  open={revisionAlertWarningOpen}
                  onClose={() => setRevisionAlertWarningOpen(false)}
                >
                  <DialogTitle>Warning</DialogTitle>
                  <DialogContent>
                    <DialogContentText>
                      {revisionAlertMessage}
                    </DialogContentText>
                  </DialogContent>
                  <DialogActions>
                    <Button
                      onClick={() => setRevisionAlertWarningOpen(false)}
                      variant="contained"
                      color="primary"
                    >
                      Close
                    </Button>
                    <Button
                      onClick={() => handleConfirm(submitForm)}
                      color="primary"
                    >
                      Confirm
                    </Button>
                  </DialogActions>
                </Dialog>
                <Form>
                  {values.legacy === 'Yes' && (
                    <>
                      <Grid>
                        <Alert
                          variant="info"
                          padding-top={'25px'}
                          padding-bottom={'25px'}
                        >
                          This is a Legacy Form 2033 and cannot be used as an
                          official record of software grading. Legacy forms were
                          generated and approved prior to the implementation of
                          this tool. Editing and approving this form will
                          convert the Form into a Standard Form 2033.
                        </Alert>
                      </Grid>{' '}
                    </>
                  )}
                  {values.rejected && (
                    <Rejection
                      classes={classes}
                      initialValues={initialValues}
                    />
                  )}
                  <Grid>
                    <Description
                      classes={classes}
                      values={values}
                      locks={locks}
                    />
                    <GeneralCriteria
                      classes={classes}
                      values={values}
                      locks={locks}
                    />
                    <Grid className={classes.section}>
                      <CheckboxGroup
                        label={
                          <Grid className={classes.questionHeader}>
                            <Typography>
                              <h3>Additional Software Information</h3>
                              <p className={classes.questionSubHeader}>
                                Check the boxes next to any of the following
                                criteria that apply to your software.
                              </p>
                            </Typography>
                          </Grid>
                        }
                        options={es_software}
                        name="es_software"
                        display="block"
                        inline={false}
                        control="checkbox"
                        disabled={locks.form}
                        checkboxHeader={
                          <Grid
                            className={classes.questionHeader}
                            style={{ marginTop: '30px', marginBottom: '30px' }}
                          >
                            <Typography className={classes.questionSubHeader}>
                              Check the boxes next to any of the following
                              criteria that apply to your software.
                            </Typography>
                          </Grid>
                        }
                      />
                    </Grid>
                    {!values.ltcc &&
                      Object.values(values.general_criteria).some(
                        (value) => value === true
                      ) && (
                        <NotLTCC
                          name="not_ltcc"
                          value={values.not_ltcc}
                          disabled={locks.form}
                          classes={classes}
                          parentValues={values}
                        />
                    )}
                  </Grid>
                  {!values.status &&
                    (IS_F2033_EDITOR() || IS_F2033_ADMIN()) && (
                      <Grid className={classes.section}>
                        <h3 className={classes.questionHeader}>
                          Legacy Status
                        </h3>
                        <RadioButtonGroup
                          disabled={locks.form}
                          name="legacy"
                          label="This Form 2033 is a Legacy Form 2033."
                          options={['Yes', 'No']}
                          value={values.legacy}
                        />
                      </Grid>
                  )}
                  <Grid className={classes.section}>
                    <h3 className={classes.questionHeader}>
                      Request For Proposal (RFP)
                    </h3>
                    <RadioButtonGroup
                      disabled={locks.form}
                      name="rfp"
                      label={
                        <>
                          This Form 2033 is being used in a Request for
                          Proposal.
                          <Tooltip
                            interactive={true}
                            title={
                              <Typography>
                                RFP Form 2033s do not represent a
                                complete set of Software Information and will be
                                updated once the proposal is complete.
                              </Typography>
                            }
                            arrow
                            placement="top"
                          >
                            <img
                              src={toolTipIcon}
                              width={'20px'}
                              height={'20px'}
                            />
                          </Tooltip>
                        </>
                      }
                      options={['Yes', 'No']}
                      value={values.rfp}
                    />
                  </Grid>
                  {(values.not_ltcc.sqa !== '' || values.ltcc) && (
                    <Grid>
                      <Alert
                        variant="info"
                        padding-top={'25px'}
                        padding-bottom={'25px'}
                      >
                        This software is graded as{' '}
                        {softwareGradeSummary(values)} software.
                      </Alert>
                    </Grid>
                  )}
                  {(values.isRev || values.save_only_rev) && (
                    <Grid>
                      <Alert
                        variant="warning"
                        padding-top={'25px'}
                        padding-bottom={'25px'}
                      >
                        {values.save_only_rev
                          ? 'Warning: A revision change has been detected after a save only.'
                          : `Warning: A revision change has been detected.
                      Changing ${labelsState} will result in a revision and approval process.`}
                      </Alert>
                    </Grid>
                  )}
                  <Grid container justifyContent="space-between" spacing={2}>
                    <Grid item xs={12}>
                      <SignatureBlock
                        title="Software Owner"
                        name="softwareowner"
                        variant="green"
                        searchProps={{
                          disabled:
                            values.softwareowner.status !== 'unassigned',
                        }}
                        canReassign={
                          canReassignSignatureBlock() &&
                          ((values.rlm.status !== 'unassigned' && !values.isULDA) ||
                            (values.ulda.status !== 'unassigned' && values.isULDA && values.rlm.status !== 'unassigned'))
                        }
                        onReassign={() => {
                          setFieldValue('softwareowner', {
                            ...blankValues.softwareowner,
                            user: values.softwareowner.user,
                          });
                        }}
                        userField="search"
                        value={values.softwareowner}
                        buttonText="Approve"
                      />
                    </Grid>
                    {signatureBlockDisplayHandler() && (
                      <>
                        <Grid item xs={12}>
                          <SignatureBlock
                            buttonText="Submit"
                            variant="blue"
                            title="Software Owner's RLM"
                            name="rlm"
                            validate={() => {
                              try {
                                RlmSchema.validateSync(values);
                                return true;
                              } catch (err) {
                                console.error('RLM Validation Error', err);
                                return false;
                              }
                            }}
                            validateBlock={() => values.locked}
                            value={values.rlm}
                            searchProps={{
                              disabled: disablerRLM(),
                            }}
                            canReassign={
                              canReassignSignatureBlock() &&
                              ((values.softwareowner.status !== 'unassigned' && !values.isULDA) ||
                                (values.ulda.status !== 'unassigned' && values.isULDA && values.softwareowner.status !== 'unassigned'))
                            }
                            onReassign={() => {
                              setFieldValue('rlm', {
                                ...blankValues.rlm,
                                user: values.rlm.user,
                              });
                            }}
                            userField="search"
                          >
                            <RadioButtonGroup
                              options={['Yes', 'No']}
                              name="rlm.valid_2033"
                              label="Is this a valid Form 2033"
                              disabled={locks.rlm}
                            />
                            {values.rlm.valid_2033 === 'No' && (
                              <TextArea
                                label="Please explain to the Software Owner why this is invalid"
                                name="rlm.invalid_reason"
                                disabled={locks.rlm}
                              />
                            )}
                          </SignatureBlock>
                        </Grid>
                        {/* values conditional for ULDA approver */}
                        {values.isULDA && (
                          <Grid item xs={12}>
                            {!locks.form && (
                              <RadioButtonGroup
                                label="Select a DA Type"
                                disabled={locks.form}
                                name="ulda_type"
                                inline={false}
                                options={ulda_type}
                                value={values.ulda_type}
                              />
                            )}
                            <SignatureBlock
                              buttonText="Submit"
                              variant="pink"
                              title={
                                values.ulda_type
                                  ? `DA Approver: ${values.ulda_type}`
                                  : 'DA Approver'
                              }
                              name="ulda"
                              validate={() => {
                                try {
                                  UldaSchema.validateSync(values);
                                  return true;
                                } catch (err) {
                                  console.error('ULDA Validation Error', err);
                                  return false;
                                }
                              }}
                              validateBlock={() => values.locked}
                              value={values.ulda}
                              values={values}
                              searchProps={{
                                disabled: disablerULDA(),
                              }}
                              canReassign={
                                canReassignSignatureBlock() &&
                                values.rlm.status !== 'unassigned' &&
                                values.softwareowner.status !== 'unassigned'
                              }
                              onReassign={() => {
                                setFieldValue('ulda', {
                                  ...blankValues.ulda,
                                  user: values.ulda.user,
                                });
                              }}
                              userField="search"
                            >
                              <>
                                <RadioButtonGroup
                                  options={['Yes', 'No']}
                                  name="ulda.valid_2033"
                                  label="Is this a valid Form 2033"
                                  disabled={locks.ulda}
                                />
                                {values.ulda.valid_2033 === 'No' && (
                                  <TextArea
                                    label="Please explain to the Software Owner why this is invalid"
                                    name="ulda.invalid_reason"
                                    disabled={locks.ulda}
                                  />
                                )}
                              </>
                            </SignatureBlock>
                          </Grid>
                        )}
                        {smeWarning() && IS_SME() && (
                          <Grid item xs={12}>
                            <Alert
                              variant="warning"
                              padding-top={'25px'}
                              padding-bottom={'25px'}
                            >
                              WARNING! The selected criteria for this software
                              (ML vs SRL/SC) differ significantly. Please
                              contact the SO or SRLM prior to completing this
                              review to ensure accuracy of software grading.
                            </Alert>
                          </Grid>
                        )}
                        {((locks.rlm && !values.isULDA) ||
                          (locks.rlm && values.isULDA && locks.ulda) ||
                          initialValues.sme.status === 'approved') && (
                            <Grid item xs={12}>
                              <SignatureBlock
                                buttonText="Submit"
                                variant="grey"
                                title="SQA SME"
                                name="sme"
                                validate={() => {
                                  try {
                                    SmeSchema.validateSync(values);
                                    return true;
                                  } catch (err) {
                                    console.error('SME Validation Error', err);
                                    return false;
                                  }
                                }}
                                value={values.sme}
                                searchProps={{
                                  disabled: values.sme.status !== 'unassigned',
                                  role: 'sme',
                                }}
                                userField="select"
                              >
                                <RadioButtonGroup
                                  options={['Yes', 'No']}
                                  name="sme.valid_2033"
                                  label="Is this a valid Form 2033"
                                  disabled={locks.sme}
                                />
                                {values.sme.valid_2033 === 'No' && (
                                  <TextArea
                                    label="Please explain to the Software Owner why this is invalid"
                                    name="sme.invalid_reason"
                                    disabled={locks.sme}
                                  />
                                )}
                              </SignatureBlock>
                            </Grid>
                        )}
                      </>
                    )}
                  </Grid>
                  {(IS_CURRENT_USER(initialValues.rlm.user.z_number) ||
                    IS_CURRENT_USER(
                      initialValues.softwareowner.user.z_number
                    ) ||
                    IS_F2033_EDITOR()) && (
                      <SubmitButtons
                        editMode={Boolean(editMode)}
                        locked={locks.form}
                        isSubmitting={isSubmitting}
                        onCancel={cancelEdit}
                        onSave={
                          !locks.form
                            ? (event) => {
                                saveonly = true;
                                submitForm(event);
                              }
                            : null
                        }
                        onSubmit={(event) => {
                          setSubmitted(true);
                          saveonly = false;
                          if (
                            values.status === 'Pending' &&
                            values.isCompleted &&
                            values.isRev
                          ) {
                            handleWarning();
                          } else {
                            submitForm(event);
                          }
                        }}
                        submitText={submitTextChanger()}
                      />
                  )}
                  {submitted && <InvalidFormMessage errors={errors} />}
                </Form>
              </>
            );
          }}
        </Formik>
      )}
    </Form2033Page>
  );
}

export default Form2033Form;
