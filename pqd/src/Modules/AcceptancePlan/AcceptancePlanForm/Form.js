// node modules
import cloneDeep from 'lodash.clonedeep';
import { useSnackbar } from 'notistack';
import { Formik, Form } from 'formik';
import { useState, useEffect } from 'react';
import {
  Grid,
  Dialog,
  DialogActions,
  DialogTitle,
  DialogContent,
  DialogContentText,
  Typography,
  Tooltip,
} from '@mui/material';

// local modules
import toolTipIcon from '../../../images/tooltip_icon.png';
import ExhibitHPage from '../../ExhibitH/components/ExhibitHPage';
import FAIcon from '../../../images/icons';
import PageTitle from '../../../components/PageTitle';
import UcniBanner from '../../../components/UcniBanner';
import { tierOneQuestions } from '../../ExhibitH/ExhibitHForm/constants';
import { InvalidFormMessage, SubmitButtons } from '../../../components/forms';
import { Loader, Button, LinkButton } from '../../../components/controls';
import {
  SignatureBlock,
  TextField,
  TextArea,
  UserSearch,
} from '../../../components/formik';

// utils
import AcceptancePlanAPI from '../AcceptancePlanAPI';
import ExhibitHAPI from '../../ExhibitH/ExhibitHAPI';
import FD104 from '../components/FD104';
import FD103 from '../components/FD103';
import FD102 from '../components/FD102';
import { AcceptancePlanSchema } from './schema';

import yup from '../../../utils/yup';
import { IS_EXH_ADMIN, IS_TSME } from '../../../utils/helpers';
import { initializeForm, getLocks, getLinkId, getDisplayId, tsmeReset } from './helpers';

function AcceptancePlanForm(props) {
  const { id } = props.match.params;
  const [exHValues, setExHValues] = useState();
  const { enqueueSnackbar } = useSnackbar();
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(!!id);
  const [previousValues, setPreviousValues] = useState();
  const [initialValues, setInitialValues] = useState(initializeForm());
  const [locks, setLocks] = useState(getLocks(initialValues));
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [acceptWarning, setAcceptWarning] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formHeader, setFormHeader] = useState('');
  let save_only = false;

  // fetch the specific record if one was specified
  useEffect(() => {
    async function getInitialValues() {
      if (id) {
        const { data, error } = await AcceptancePlanAPI.get(id);
        if (error) {
          return enqueueSnackbar(error, { variant: 'error' });
        }

        setLoading(false);
        const initialValues = initializeForm(data);

        setInitialValues(initialValues);
        setLocks(getLocks(initialValues));
      }
    }
    async function getExHValues() {
      const { data, error } = await ExhibitHAPI.get(id);
      if (error) {
        return enqueueSnackbar(error, { variant: 'error' });
      }
      setExHValues(data);
    }
    getExHValues();
    getInitialValues();
  }, [id, enqueueSnackbar]);

  // Handle submitting the form
  async function handleSubmit(values, formik) {
    // lock the form and save edit mode
    values.locked = !save_only;
    values.editMode = editMode;
    let data, error;
    let newacceptanceplan = false;

    if (values.acc_id) {
      ({ data, error } = await AcceptancePlanAPI.update(values));
    } else {
      newacceptanceplan = true;

      ({ data, error } = await AcceptancePlanAPI.add(values));
    }
    if (error) {
      return enqueueSnackbar(error, { variant: 'error' });
    }

    formik.setSubmitting(false);
    setEditMode(false);

    if (save_only) {
      enqueueSnackbar(
        values.acc_id
          ? `Saved Acceptance Plan: ${values.acc_id}`
          : 'Saved Acceptance Plan',
        { variant: 'success' }
      );
    } else {
      if (values.acc_id) {
        enqueueSnackbar(`Updated Acceptance Plan ${values.acc_id}`, {
          variant: 'success',
        });
      } else {
        enqueueSnackbar('Approved: New Acceptance Plan', {
          variant: 'success',
        });
      }
    }

    const initialValues = initializeForm(data);

    setInitialValues(initialValues);
    setLocks(getLocks(initialValues));

    if (newacceptanceplan) {
      props.history.push(`/app/acceptanceplan/form/${getLinkId(data)}`);
    }
  }

  /**
   * Unlocks a form for editing
   */
  function unlockForEditing() {
    // clone these values so formik knows to update
    const currentValues = cloneDeep(initialValues);
    const previousValues = cloneDeep(initialValues);

    // unlock form and unassign P-TSME
    tsmeReset(currentValues);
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

  function handleIDWarning(values, clauseChecker) {
    setIsWarningOpen(!isWarningOpen);

    if (!clauseChecker && values.fd !== 'FD104') {
      values.fd === 'FD103'
        ? setAcceptWarning(
          "Unchecking 'Independent Oversight of Work Performance' will remove QD-09 from Exhibit H clauses. Do you still want to submit?"
        )
        : setAcceptWarning(
          "Unchecking 'Attribute will be verified in Source Verification report' will remove QD-09 from Exhibit H clauses. Do you still want to submit?"
        );
    }
  }

  function handleIDConfirm(submitForm, values, clauseChecker, event) {
    if (values.fd !== 'FD104' && !values.qd_09 && clauseChecker) {
      values.qd_09 = true;
    }
    if (values.fd !== 'FD104' && values.qd_09 && !clauseChecker) {
      values.qd_09 = false;
    }
    submitForm(event);
    if (values?.qd_09_comments !== '' || values.fd === 'FD104') {
      setIsWarningOpen(false);
    }
  }

  const nonFormStandardMessage = (
    <>
      <p>An Acceptance Plan is NOT required when Software is procured under P841-1.
        No further action is required.</p>
      <p>
        Software acceptance is received and approved through the ASM process.
      </p>
      <p>
        Software procurement acceptance is <span style={{ textDecoration: 'underline' }}>not</span> software approval for use. Prior to use,
        software approval for use requirements in P1040, {' '}
        <span style={{ fontStyle: 'italic' }}>Software Quality Management</span>, or ESM, Chapter 21-Software, must be met.
      </p>
      <p>
        For assistance with software quality requirements, see {' '}
        <a
          href={'https://int.lanl.gov/org/ddops/aldeshq/' +
            'quality-performance-assurance/institutional-quality' +
            '/institutional-quality-programs/software-quality/index.shtml'}
          target="_blank"
          rel="noreferrer"
          style={{ textDecoration: 'underline' }}
        >
          Software Quality Assurance webpage
        </a> {' '}
        or contact the IQPA-IQ Software Quality Assurance (SQA)
        team at {' '}
        <a
          style={{ textDecoration: 'underline' }}
          href={'mailto:P1040@lanl.gov?subject=Exhibit H + Acceptance Plan Questions'}>
          P1040@lanl.gov
        </a>.
        </p>
      </>
  );
  return (
    <ExhibitHPage>
      <Grid container spacing={2}>
        <Grid>
          <PageTitle
            title={
              initialValues.acc_id
                ? `Acceptance Plan: ${getDisplayId(initialValues)}`
                : 'New Acceptance Plan'
            }
          />
        </Grid>
      </Grid>
      {id && !loading && (
        <Grid
          container
          spacing={1}
          alignItems="center"
          justifyContent="flex-end"
          style={{ marginBottom: '2px' }}
        >
          <Grid item>
            <LinkButton
              leftIcon="edit"
              color="secondary"
              to={`/app/exhibit-h/${id}`}
            >
              Exhibit-H Form
            </LinkButton>
          </Grid>
          {(IS_EXH_ADMIN() || IS_TSME()) && locks.form && (
            <Grid item>
              <Button
                leftIcon="edit"
                color="secondary"
                onClick={unlockForEditing}
              >
                Edit
              </Button>
            </Grid>
          )}
          {initialValues.acc_id && (
            <Grid item>
              <LinkButton
                color="secondary"
                to={`/app/acceptanceplan/print/${id}`}
                target="_"
              >
                <FAIcon icon="print" left />
                Print View
              </LinkButton>
            </Grid>
          )}
        </Grid>
      )}
      <UcniBanner />

      {loading ? (
        <Loader />
      ) : (
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          enableReinitialize
          validationSchema={() =>
            save_only ? yup.object() : AcceptancePlanSchema
          }
        >
          {({ values, errors, isSubmitting, touched, submitForm }) => {
            console.log('VALUES', values);
            // console.log('ERRORS', errors);
            // console.log('TOUCHED', touched);

            // Check if values has the EXH ID. If it does NOT then assign id otherwise values.id
            // eslint-disable-next-line no-unused-expressions
            values.id ? values.id : (values.id = id);
            if (exHValues?.pqd_type === 'QL-1') {
              values.acc_pqd_type = tierOneQuestions[0][0];
            }
            if (exHValues?.pqd_type === 'QL-2') {
              values.acc_pqd_type = tierOneQuestions[1][0];
            }
            if (exHValues?.pqd_type === 'QL-3') {
              values.acc_pqd_type = tierOneQuestions[2][0];
            }
            values.acc_procurement_id = exHValues?.procurement_id;

            const handleRendering = () => {
              const exHInfo = (
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <h2>{formHeader}</h2>
                  </Grid>
                  <Grid item xs={8}>
                    <TextField
                      name="acc_procurement_id"
                      label="Procurement ID"
                      disabled={true}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      name="acc_pqd_type"
                      label="Quality Level"
                      disabled={true}
                    />
                  </Grid>
                </Grid>
              );
              if (
                exHValues?.procurement_type === 'IESL' &&
                exHValues.supplier_options?.Physical &&
                !(
                  exHValues.supplier_options?.Services ||
                  exHValues.supplier_options?.Software ||
                  exHValues.supplier_options?.Calibration
                )
              ) {
                setFormHeader(
                  'Form IQPA-IQ-FD-104: Commercial Quality Receipt Inspection Plan and Criteria'
                );
                values.fd = 'FD104';
                return (
                  <>
                    {exHInfo}
                    <FD104
                      disabled={locks.form}
                      value={values.FD104}
                      name="FD104"
                      exHValues={exHValues}
                      parentValues={values}
                    />
                  </>
                );
              } else if (
                (exHValues?.procurement_type === 'DOE' ||
                  exHValues?.procurement_type === 'LANL') &&
                exHValues.supplier_options?.Physical &&
                !(
                  exHValues.supplier_options?.Services ||
                  exHValues.supplier_options?.Software ||
                  exHValues.supplier_options?.Calibration
                )
              ) {
                values.fd = 'FD102';
                setFormHeader(
                  'IQPA-IQ-FD-102: Procured Item Acceptance Plan and Criteria'
                );

                return (
                  <>
                    {exHInfo}
                    <FD102
                      disabled={locks.form}
                      value={values.FD102}
                      name="FD102"
                      exHValues={exHValues}
                      parentValues={values}
                    />
                  </>
                );
              } else if (
                ((exHValues?.procurement_type === 'DOE' ||
                  exHValues?.procurement_type === 'LANL') &&
                  exHValues?.supplier_options?.Services &&
                  !(exHValues.supplier_options?.Physical ||
                    exHValues.supplier_options?.Software)) ||
                (exHValues?.supplier_options?.Calibration && exHValues.pqd_type === 'QL-2')) {
                values.fd = 'FD103';
                setFormHeader(
                  'IQPA-IQ-FD-103: Procured Service Acceptance Plan and Criteria'
                );
                return (
                  <>
                    {exHInfo}
                    <FD103
                      disabled={locks.form}
                      value={values.FD103}
                      name="FD103"
                      exHValues={exHValues}
                      parentValues={values}
                    />
                  </>
                );
              } else if (
                exHValues?.procurement_type === 'IESL' &&
                exHValues?.supplier_options?.Services &&
                !(
                  exHValues?.supplier_options?.Physical ||
                  exHValues?.supplier_options?.Software ||
                  exHValues?.supplier_options?.Calibration
                )
              ) {
                return (
                  <Typography variant="h5">
                    The CGD or IQV plan is the acceptance plan, no additional
                    documents needed.
                  </Typography>
                );
              } else if (
                exHValues?.supplier_options?.Services &&
                exHValues?.supplier_options?.Physical &&
                !exHValues?.supplier_options?.Software
              ) {
                return (
                  <>
                    <Typography variant="h6">
                      <span style={{ textDecoration: 'underline' }}>
                        Acceptance Plan for both Items & Services
                      </span>
                      <br />
                      The Acceptance Plan for both Items and Services is built
                      as a pdf fillable template. <br />
                      Please reference P841-1 for guidance and
                      minimum requirements. <br />
                      Working with members of the project team, the PTSME will
                      develop the Acceptance Plan. <br />
                      Click on the link below to access the Acceptance Plan
                      template.
                    </Typography>
                    <Button
                      leftIcon="file"
                      href={`${process.env.PUBLIC_URL}/ItemsServicesAccPlan.pdf`} //
                      target="_blank" // Opens in a new tab
                      rel="noopener noreferrer" // Security feature
                      style={{ marginTop: '1rem', marginBottom: '1rem' }}
                      color="secondary"
                    >
                      Items & Services
                    </Button>
                  </>
                );
              } else if (
                exHValues?.supplier_options.Software &&
                !exHValues?.supplier_options?.Physical &&
                !exHValues?.supplier_options?.Services
              ) {
                return (
                  <Typography variant="h5" style={{ fontWeight: 'bold' }}>
                   {nonFormStandardMessage}
                  </Typography>
                );
              } else if (
                exHValues?.supplier_options?.Physical &&
                exHValues?.supplier_options?.Software &&
                exHValues?.supplier_options?.Services
              ) {
                return (
                  <>
                    <Typography variant="h5" style={{ marginBottom: '20px', fontWeight: 'bold' }}>
                      The PQD Tool will not generate an Acceptance Plan when Items,
                      Services and Software are all selected.
                      The P-TSME must develop the Acceptance Plans for Items and Services separate from Software.
                      Click on the link below to access IQPA-IQ-FD-102: {' '}
                      <span style={{ fontStyle: 'italic' }}>Procured Item Acceptance Plan and Criteria</span>,
                      and IQPA-IQ-FD-103: {' '}
                      <span style={{ fontStyle: 'italic' }}>Procured Service Acceptance Plan and Criteria.</span>
                      <p>
                        <a
                          href={'https://int.lanl.gov/org/ddops/aldbus/si/dcrm/dcrm-docs/IQPA/IQPA-IQ-FD-102.docx'}
                          target="_blank"
                          rel="noreferrer"
                          style={{ textDecoration: 'underline' }}
                        >
                          IQPA-IQ-FD-102 {' '}
                        </a> & <a
                          href={'https://int.lanl.gov/org/ddops/aldbus/si/dcrm/dcrm-docs/IQPA/IQPA-IQ-FD-103.docx'}
                          target="_blank"
                          rel="noreferrer"
                          style={{ textDecoration: 'underline' }}
                        >
                          IQPA-IQ-FD-103 {' '}
                        </a>
                      </p>
                      {nonFormStandardMessage}
                    </Typography>
                  </>
                );
              } else if (
                exHValues?.supplier_options?.Physical &&
                exHValues?.supplier_options?.Software &&
                !exHValues?.supplier_options?.Services
              ) {
                return (
                  <Typography variant="h5" style={{ fontWeight: 'bold' }}>
                    <p>The PQD Tool will not generate an Acceptance Plan when both Items and Software is selected.
                      Form IQPA-IQ-FD-102, {' '}
                      <span style={{ fontStyle: 'italic' }}>Procured Item Acceptance Plan and Criteria</span> {' '}
                      must be used for items only.
                      Click on the link below to access the form.
                    </p>
                    <a
                      href={'https://int.lanl.gov/org/ddops/aldbus/si/dcrm/dcrm-docs/IQPA/IQPA-IQ-FD-102.docx'}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: 'underline' }}
                    >
                      IQPA-IQ-FD-102 {' '}
                    </a>
                    {nonFormStandardMessage}
                  </Typography>
                );
              } else if (
                !exHValues?.supplier_options?.Physical &&
                exHValues?.supplier_options?.Software &&
                exHValues?.supplier_options?.Services
              ) {
                return (
                  <Typography variant="h5" style={{ fontWeight: 'bold' }}>
                    <p>The PQD Tool will not generate an Acceptance Plan when both services and software is selected.
                      Form IQPA-IQ-FD-103, <span style={{ fontStyle: 'italic' }}>Procured Service Acceptance Plan and Criteria</span> {' '}
                      must be used for services only, separate from the software purchase.
                      Click on the link below to access the form.
                    </p>
                    <a
                      href={'https://int.lanl.gov/org/ddops/aldbus/si/dcrm/dcrm-docs/IQPA/IQPA-IQ-FD-103.docx'}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: 'underline' }}
                    >
                      IQPA-IQ-FD-103 {' '}
                    </a>
                    {nonFormStandardMessage}
                  </Typography>
                );
              }
            };
            const clauseChecker = () => {
              const nestValues = values[values.fd];
              const attr = nestValues
                ? Object.keys(nestValues).some(
                  (key) =>
                    key.includes('attr') && nestValues[key].Attribute === true
                )
                : false;

              if (values.FD103.tier_one_questions?.Oversight || attr) {
                return true;
              }
            };

            return (
              <>
                <Dialog open={isWarningOpen} onClose={handleIDWarning}>
                  <DialogTitle>Warning</DialogTitle>
                  <DialogContent>
                    <DialogContentText>{acceptWarning}</DialogContentText>
                    {values.fd !== 'FD104' && clauseChecker() ? (
                      <TextArea
                        name="qd_09_comments"
                        label="QD-09: Detail activities subject to witness, test, inspection, assessment, or other oversight or provide references to the procurement document(s) where the information is provided."
                      />
                    ) : null}
                  </DialogContent>
                  <DialogActions>
                    <Button
                      onClick={handleIDWarning}
                      style={{ backgroundColor: 'red', color: 'white' }}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() =>
                        handleIDConfirm(submitForm, values, clauseChecker())
                      }
                      color="primary"
                    >
                      Confirm
                    </Button>
                  </DialogActions>
                </Dialog>
                <Form>
                  {handleRendering()}
                  {values.fd !== 'FD103' && values.fd !== '' && (
                    <Grid
                      container
                      justifyContent="space-between"
                      style={{ marginBottom: '1rem' }}
                      spacing={2}
                    >
                      <Grid item xs={6}>
                        <UserSearch
                          label="Owning Manager"
                          name="om"
                          style={{
                            padding: '1rem',
                            borderRadius: '10px',
                            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
                          }}
                          disabled={locks.form}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <UserSearch
                          label="NCR Coordinator"
                          name="ncrc"
                          variant="blue"
                          disabled={locks.form}
                          style={{
                            padding: '1rem',
                            borderRadius: '10px',
                            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
                          }}
                        />
                      </Grid>
                      {values.fd === 'FD102' && (
                        <>
                          <Grid item xs={6}>
                            <UserSearch
                              label={
                                <Typography>
                                  Additional Personnel to Contact{' '}
                                  <Tooltip
                                    placement="top"
                                    arrow
                                    title={
                                      'List up to 2 additional personnel who may need to be notified of any holds or NCRs.'
                                    }
                                  >
                                    <img
                                      src={toolTipIcon}
                                      width={'20px'}
                                      height={'20px'}
                                    />
                                  </Tooltip>
                                </Typography>
                              }
                              name="add_user_one"
                              style={{
                                padding: '1rem',
                                borderRadius: '10px',
                                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
                              }}
                              disabled={locks.form}
                            />
                          </Grid>
                          <Grid item xs={6}>
                            <UserSearch
                              label={
                                <Typography>
                                  Additional Personnel to Contact{' '}
                                  <Tooltip
                                    placement="top"
                                    arrow
                                    title={
                                      'List up to 2 additional personnel who may need to be notified of any holds or NCRs.'
                                    }
                                  >
                                    <img
                                      src={toolTipIcon}
                                      width={'20px'}
                                      height={'20px'}
                                    />
                                  </Tooltip>
                                </Typography>
                              }
                              name="add_user_two"
                              variant="blue"
                              disabled={locks.form}
                              style={{
                                padding: '1rem',
                                borderRadius: '10px',
                                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
                              }}
                            />
                          </Grid>
                        </>
                      )}
                    </Grid>
                  )}
                  {IS_TSME() && locks.form && values.fd !== '' && (
                    <SignatureBlock
                      buttonText="Submit"
                      disabled={locks.returned}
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
                  {values.fd !== '' && (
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
                      onSubmit={(event) => {
                        setSubmitted(true);
                        save_only = false;
                        if (
                          ((clauseChecker() &&
                            (!values.qd_09 || values.exH_qd_09)) ||
                            (values.qd_09 && !clauseChecker())) &&
                          !exHValues.qd_09
                        ) {
                          values.fd !== 'FD103'
                            ? setAcceptWarning(
                              `Checking 'Attribute will be verified in Source Verification report' will add ${values.fd !== 'FD104'
                                ? '(QD-09)'
                                : exHValues.iesl.ml === 'Yes'
                                  ? 'CGD-QC-03'
                                  : 'IQV-QC-02'
                              } to Exhibit H clauses. Do you still want to submit?`
                            )
                            : setAcceptWarning(
                              "Checking 'Independent Oversight of Work Performance' will add QD-09 to Exhibit H clauses. Do you still want to submit?"
                            );
                          handleIDWarning(values, clauseChecker());
                        } else {
                          if (exHValues.qd_09) {
                            values.exH_qd_09 = true;
                          }
                          submitForm(event);
                        }
                      }}
                    />
                  )}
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

export default AcceptancePlanForm;
