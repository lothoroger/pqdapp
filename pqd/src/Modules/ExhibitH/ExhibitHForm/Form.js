// node modules
import { useSnackbar } from 'notistack';
import {
  Grid,
  IconButton,
  Typography,
  Dialog,
  DialogActions,
  DialogTitle,
  DialogContent,
  DialogContentText,
  Tooltip
} from '@mui/material';
import { useState, useEffect } from 'react';
import { Form, Formik } from 'formik';
import cloneDeep from 'lodash.clonedeep';
import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material';
import { sortBy } from 'lodash';

// local modules
import PageTitle from '../../../components/PageTitle';
import UcniBanner from '../../../components/UcniBanner';
import FAIcon from '../../../images/icons';
import { Loader, Button, LinkButton } from '../../../components/controls';
import { Link } from 'react-router-dom';
import {
  InvalidFormMessage,
  SubmitButtons
} from '../../../components/forms';
import {
  RadioButtonGroup,
  TextField,
  SignatureBlock,
  CheckboxGroup,
} from '../../../components/formik';

import ClauseCheckboxGroup from '../components/ClauseCheckboxGroup';
import {
  tierOneQuestions,
  tierTwoQuestions,
  tierTwoQuestionsQL3,
  tierThreeQuestions,
  tierThreeQuestionsQL3,
  constructionQDComments,
  sd330,
} from './constants';
import { useClauses } from '../../ExhibitHClause/components/useClauses';
import ExHPart1 from '../components/ExHPart1';
import NonIESL from '../components/NonIESL';

import Doe from '../components/Doe';
import Lanl from '../components/Lanl';

// utils
import ExhibitHAPI from '../ExhibitHAPI';
import { ExhibitHSchema } from './schema';
import yup from '../../../utils/yup';
import { IS_CURRENT_USER, IS_EXH_ADMIN, IS_TSME } from '../../../utils/helpers';
import {
  initializeForm,
  getLocks,
  getLinkId,
  selectClauses,
  getDisplayId,
  tsmeReset,
} from './helpers';
import ExhibitHPage from '../components/ExhibitHPage';

// a flag that tells whether to validate or not on submission
// Dev fix
/**
 *      The form for creating new sub-ExhibitH
 *
 *
 */
function ExhibitHForm(props) {
  const { id } = props.match.params;
  const clauses = useClauses();
  const { enqueueSnackbar } = useSnackbar();
  const [editMode, setEditMode] = useState(false);
  const [initialValues, setInitialValues] = useState(initializeForm());
  const [loading, setLoading] = useState(!!id);
  const [locks, setLocks] = useState(getLocks(initialValues));
  const [previousValues, setPreviousValues] = useState();
  const [supplierOptionHelperText, setSupplierOptionHelperText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isExpandedPart1, setIsExpandedPart1] = useState(false);
  const [isExpandedPart2, setIsExpandedPart2] = useState(false);
  const [isFormWarningOpen, setIsFormWarningOpen] = useState(false);
  const [isIDWarningOpen, setIsIDWarningOpen] = useState(false);
  const [acceptWarning, setAcceptWarning] = useState('');
  let save_only = false;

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
    if (values.supplier_options.Construction) {
      handleConstructionSubmit(values);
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
      enqueueSnackbar(id ? `Saved Exhibit H: ${id}` : 'Saved Exhibit H', { variant: 'success' });
    } else {
      if (id) {
        enqueueSnackbar(`Approved Updated Exhibit H: ${id}`, { variant: 'success' });
      } else {
        enqueueSnackbar('Approved: New Exhibit H', { variant: 'success' });
      }
    }

    // update the form
    const initialValues = initializeForm(data);
    setInitialValues(initialValues);
    setLocks(getLocks(initialValues));

    //  Add the ID to the URL if the entry is new
    if (newExbibit_H) {
      props.history.push(`/app/exhibit-h/form/${getLinkId(data)}`);
    }
  }

  /**
   * Unlocks a form for editing
   */
  function unlockForEditing() {
    // clone these values so formik knows to update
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

  function handleConstructionSubmit(values) {
    // If QD-02, QD-03, QD-09, QD-14, QD-15, QD-17, QD-19 comments starts with their constant
    // return values as normal
    // else add the constants to the start of the values
    values.ExH_Part1.qd_02_comments =
      values.ExH_Part1.qd_02_comments.startsWith(constructionQDComments.qd_02_comments)
        ? values.ExH_Part1.qd_02_comments
        : constructionQDComments.qd_02_comments + values.ExH_Part1.qd_02_comments;

    values.ExH_Part1.qd_03_comments =
      values.ExH_Part1.qd_03_comments.startsWith(constructionQDComments.qd_03_comments)
        ? values.ExH_Part1.qd_03_comments
        : constructionQDComments.qd_03_comments + values.ExH_Part1.qd_03_comments;

    values.ExH_Part1.qd_09_comments =
      values.ExH_Part1.qd_09_comments.startsWith(constructionQDComments.qd_09_comments)
        ? values.ExH_Part1.qd_09_comments
        : constructionQDComments.qd_09_comments + values.ExH_Part1.qd_09_comments;

    values.ExH_Part1.qd_14_comments =
      values.ExH_Part1.qd_14_comments.startsWith(constructionQDComments.qd_14_comments)
        ? values.ExH_Part1.qd_14_comments
        : constructionQDComments.qd_14_comments + values.ExH_Part1.qd_14_comments;

    values.ExH_Part1.qd_15_comments =
      values.ExH_Part1.qd_15_comments.startsWith(constructionQDComments.qd_15_comments)
        ? values.ExH_Part1.qd_15_comments
        : constructionQDComments.qd_15_comments + values.ExH_Part1.qd_15_comments;

    values.ExH_Part1.qd_17_comments =
      values.ExH_Part1.qd_17_comments.startsWith(constructionQDComments.qd_17_comments)
        ? values.ExH_Part1.qd_17_comments
        : constructionQDComments.qd_17_comments + values.ExH_Part1.qd_17_comments;

    values.ExH_Part1.qd_19_comments =
      values.ExH_Part1.qd_19_comments.startsWith(constructionQDComments.qd_19_comments)
        ? values.ExH_Part1.qd_19_comments
        : constructionQDComments.qd_19_comments + values.ExH_Part1.qd_19_comments;
  }

  return (
    <ExhibitHPage>
      <UcniBanner />
      <Grid container spacing={2}>
        <Grid item xs={4}>
          {/* double ternary to display nothing on refresh instead of 'New Exhibit-H Entry' for a split second */}
          <PageTitle title={initialValues.id ? getDisplayId(initialValues) : !loading ? 'New Exhibit H Entry' : ''} />
        </Grid>

        {id && !loading && (
          <Grid container item xs={8} alignItems="center" justifyContent='flex-end'>
            {initialValues.procurement_type !== 'SD330' &&
              id &&
              initialValues.pqd_type &&
              !editMode &&
              (
                <Grid style={{ marginRight: '5px' }}>
                  <LinkButton
                    leftIcon='upload'
                    color='secondary'
                    to={`/app/acceptanceplan/form/${id}`}
                  >
                    Acceptance Plan
                  </LinkButton>
                </Grid>
              )}

            <Grid style={{ marginRight: '5px' }}>
              <LinkButton
                leftIcon='eye'
                color='secondary'
                to={`/app/exhibit-h/${id}`}
              >
                View Exhibit H
              </LinkButton>
            </Grid>
            {locks.form && ((IS_CURRENT_USER(initialValues.tsme?.user?.z_number) && IS_TSME()) ||
              IS_EXH_ADMIN()) && (
                <Grid style={{ marginRight: '5px' }}>
                  <Button leftIcon="edit" color="secondary" onClick={unlockForEditing}>
                    Edit
                  </Button>
                </Grid>)}
            <Grid>
              <LinkButton
                color='secondary'
                to={`/app/exhibit-h/print/${id}`}
                target='_'
              >
                <FAIcon icon='print' left />
                Print View
              </LinkButton>
            </Grid>
          </Grid>
        )}
      </Grid>

      {loading ? (
        <Loader />
      ) : (
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          enableReinitialize
          validationSchema={() => (save_only ? yup.object() : ExhibitHSchema)}
        >
          {({
            values,
            errors,
            isSubmitting,
            touched,
            submitForm,
          }) => {
            // console.log('VALUES', values);
            // console.log('ERRORS', errors);
            // console.log('TOUCHED', touched);

            const tierTwoQuestionsHandler = () => {
              // All preexisting SD330 records are to remain unchanged
              // However all newly created records should reflect PD330
              // pd330 boolean is set in the backend on the .ADD() method as a flag. The value does not change
              if (values.pqd_type === 'QL-3') {
                return values.pd330 || !values.id ? tierTwoQuestionsQL3 : tierTwoQuestionsQL3.toSpliced(1, 1, sd330);
              }
              return values.pd330 || !values.id ? tierTwoQuestions : tierTwoQuestions.toSpliced(1, 1, sd330);
            };
            function handleProcType(e) {
              if (initialValues.procurement_type !== e.target.value && e.target.value !== undefined && initialValues.status === 'Approved') {
                setAcceptWarning('the QA Program the subcontractor will use for the procurement');
                setIsFormWarningOpen(true);
              }
            }

            function handleSupplierOptions() {
              Object.keys(initialValues.supplier_options).forEach((key) => {
                if (initialValues.supplier_options[key] !== !values.supplier_options[key] && initialValues.status === 'Approved') {
                  setAcceptWarning('what the subcontractor will provide');
                  setIsFormWarningOpen(true);
                }
              });
            }

            const tierThreeOptionsHandler = () => {
              if (values.pqd_type === 'QL-2' && values.procurement_type !== 'IESL') {
                return tierThreeQuestions;
              }
              if (values.pqd_type === 'QL-3') {
                return tierThreeQuestionsQL3;
              }
              return tierThreeQuestions.slice(0, 3);
            };

            // get a list of clauses selected and assign the value to clauses
            const { selectedClauses, clauseData } = selectClauses(clauses, values);
            values.clauses = clauseData;

            // Handle calibration mutual exclusivity from the other checkbox
            // options and make procurement blank to avoid potential bugs
            if (values.supplier_options.Calibration) {
              values.supplier_options.Calibration = true;
              values.supplier_options.Physical = false;
              values.supplier_options.Services = false;
              values.supplier_options.Software = false;
              values.procurement_type = 'Calibration';
              setSupplierOptionHelperText('calibration sevices');
            }

            // Set calibration to false whenever not on QL-2
            if (values.pqd_type !== 'QL-2') {
              values.supplier_options.Calibration = false;
            }

            // When SD330 is selected checkboxes are hidden this is just erasing values to avoid potential bugs
            if (values.procurement_type === 'SD330') {
              values.supplier_options.Calibration = false;
              values.supplier_options.Physical = false;
              values.supplier_options.Services = false;
              values.supplier_options.Software = false;
              values.ExH_Part1.cert_conf = 'No';
            }

            // Handles switching to ONLY services after making supplier_manu selection. Sets supplier_manu to blank
            if (values.supplier_options.Services &&
              !values.supplier_options.Physical &&
              !values.supplier_options.Software) {
              values.lanl.supplier_manu = '';
            }

            // Handles QL-3 Construction default values being set
            if (values.supplier_options.Construction && values.pqd_type === 'QL-3') {
              values.procurement_type = 'LANL';
              values.lanl.proc_engin = 'Yes';
              values.lanl.qa_require = 'No';
              values.supplier_options = {
                Physical: false,
                Services: false,
                Software: false,
                Construction: true
              };
              setSupplierOptionHelperText('construction');
            }

            // Set Construction to false whenever not on QL-3
            if (values.pqd_type !== 'QL-3') {
              values.supplier_options.Construction = false;
            }

            return <>
              <Dialog open={isFormWarningOpen} onClose={() => setIsFormWarningOpen(false)}>
                <DialogTitle>Warning</DialogTitle>
                <DialogContent>
                  <DialogContentText>
                    {`Changing ${acceptWarning} will change what acceptance forms are displayed`}
                  </DialogContentText>
                </DialogContent>
                <Button onClick={() => setIsFormWarningOpen(false)} variant="contained" color="primary">
                  Close
                </Button>
              </Dialog>
              <Dialog open={isIDWarningOpen} onClose={handleIDWarning}>
                <DialogTitle>Warning</DialogTitle>
                <DialogContent>
                  <DialogContentText>
                    Editing the Procurement ID will not trigger a new revision.
                    Other form changes must be applied to apply a new revision number.
                  </DialogContentText>
                </DialogContent>
                <DialogActions>
                  <Button onClick={handleIDWarning} style={{ backgroundColor: 'red', color: 'white' }}>
                    Cancel
                  </Button>
                  <Button onClick={() => handleIDConfirm(submitForm)} color='primary'>
                    Confirm
                  </Button>
                </DialogActions>
              </Dialog>
              <Form>
                <RadioButtonGroup
                  disabled={locks.form}
                  inline={false}
                  control='checkbox'
                  label='Select Procurement Quality Level (QL) from P841-1:'
                  name='pqd_type'
                  display='block'
                  options={tierOneQuestions}
                />
                {values.procurement_type !== 'SD330' && values.pqd_type && (
                  <>
                    {supplierOptionHelperText &&
                      (values.supplier_options.Calibration ||
                        values.supplier_options.Construction) && (
                        <Typography style={{ marginBottom: '10px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                          Selecting {supplierOptionHelperText} will un-select the other three options
                        </Typography>
                      )}
                    <div onChange={handleSupplierOptions}>
                      <CheckboxGroup
                        disabled={locks.form}
                        inline={false}
                        control='checkbox'
                        label='Select all that apply:'
                        name='supplier_options'
                        display='block'
                        options={tierThreeOptionsHandler()}
                        style={{ marginBottom: '4px' }}
                      />
                    </div>
                    {values.supplier_options.Software && (
                      <Typography style={{ marginBottom: '16px', fontSize: '0.8rem', fontWeight: 'bold', textDecoration: 'underline red' }}>
                        <span style={{ color: 'red' }}>Note:</span>{' '}<Link to='/app/form2033/new' target="_blank" rel="noopener noreferrer">
                          Form 2033
                        </Link> must be completed for every software related procurement.
                      </Typography>
                    )}
                  </>
                )}
                <TextField
                  disabled={locks.form}
                  style={{ marginTop: '20px' }}
                  label={
                    <>
                      Procurement ID (SR, CW, C, or PR number as applicable)
                      <p style={{ marginBottom: '8px', marginTop: '0px' }}>
                        <span style={{ color: 'red' }}>Note:</span>{' '}
                        <span style={{ color: 'blue', fontStyle: 'italic' }}>
                          Procurement ID is required and must match the type
                          of Ariba submission. (i.e. PR number for Purchase
                          Requests, SR number for Sourcing Requests, etc.).
                        </span>
                      </p>
                    </>
                  }
                  name='procurement_id'
                  maxLength={30}
                  helperText={initialValues.status === 'Approved' ? 'Editing ONLY the ID will not cause a revision change' : null}
                  placeholder='30 character limit' />
                <p>
                  <span style={{ color: 'red' }}>Note:</span>{' '}
                  <span style={{ color: 'blue', fontStyle: 'italic' }}>
                    All changes to the Exhibit H and/or Acceptance Plan must
                    be completed within the PQD Tool to be authenticated by
                    the P-TSME. Handwritten or digital changes/edits made to
                    the pdf documents are unacceptable. Reference P841-1.
                  </span>
                </p>
                {(values.pqd_type === 'QL-3' ||
                  values.pqd_type === 'QL-1' ||
                  (values.pqd_type === 'QL-2' &&
                    !values.supplier_options.Calibration)) && (
                    <div onClick={handleProcType}>
                      <RadioButtonGroup
                        disabled={locks.form}
                        inline={false}
                        control='checkbox'
                        label='Select the type of QA Program the subcontractor will use for the procurement:'
                        name='procurement_type'
                        display='block'
                        options={tierTwoQuestionsHandler()}
                      />
                    </div>
                  )}
                {((values.procurement_type === 'SD330' && values.pqd_type !== 'QL-2') ||
                  (!values.supplier_options.Calibration && values.pqd_type === 'QL-2' && values.procurement_type === 'SD330')) && (
                    <RadioButtonGroup
                      disabled={locks.form}
                      label='Will subcontractor be required to provide a project specific QA/QC plan?'
                      name='supplier_qa_qc'
                      options={['Yes', 'No']}
                    />

                  )}
                {((values.pqd_type === 'QL-2' && values.supplier_options.Calibration) ||
                  (values.supplier_qa_qc === 'Yes' && values.procurement_type === 'SD330') ||
                  values.procurement_type === 'DOE' || values.procurement_type === 'LANL') && (
                    <ExHPart1
                      disabled={locks.form}
                      name="ExH_Part1"
                      value={values.ExH_Part1}
                      parentValues={values}
                    />
                  )}
                {(values.pqd_type !== 'QL-2' ||
                  (values.pqd_type === 'QL-2' && !values.supplier_options.Calibration)) && (
                    <>
                      {values.procurement_type === 'IESL' &&
                        <NonIESL
                          disabled={locks.form}
                          name='iesl'
                          value={values.iesl}
                          parentValues={values}
                        />
                      }
                      {values.procurement_type === 'DOE' &&
                        <Doe
                          disabled={locks.form}
                          name="doe"
                          value={values.doe}
                          parentValues={values}
                        />}
                      {values.procurement_type === 'LANL' &&
                        <Lanl
                          disabled={locks.form}
                          initialValues={initialValues.lanl}
                          value={values.lanl}
                          parentValues={values}
                          name={'lanl'}
                        />}
                    </>
                  )}
                {selectedClauses.length > 0 && (
                  <>
                    <div style={{ display: 'flex', width: '100%', alignItems: 'center' }}>
                      <h3 style={{ margin: '0px' }}>Applied Clauses Part 1</h3>
                      <Tooltip placement='top' arrow title={isExpandedPart1 ? 'Collapse Exhibit H Part 1' : 'Expand Exhibit H Part 1'}>
                        <IconButton
                          aria-label='expand row'
                          size='small'
                          onClick={() => setIsExpandedPart1(!isExpandedPart1)}
                        >
                          {isExpandedPart1
                            ? <KeyboardArrowDown />
                            : <KeyboardArrowUp />}
                        </IconButton>
                      </Tooltip>
                    </div>
                    {isExpandedPart1
                      ? <ClauseCheckboxGroup
                        clauseOptions={sortBy(selectedClauses.filter((clause) => /QD/.test(clause.qc)), 'qc')}
                        disabled={locks.form}
                      />
                      : null}
                    <div style={{ display: 'flex', width: '100%', alignItems: 'center' }}>
                      <h3 style={{ margin: '0px' }}>Applied Clauses Part 2</h3>
                      <Tooltip placement='top' arrow title={isExpandedPart1 ? 'Collapse Exhibit H Part 2' : 'Expand Exhibit H Part 2'}>
                        <IconButton
                          aria-label='expand row'
                          size='small'
                          onClick={() => setIsExpandedPart2(!isExpandedPart2)}
                        >
                          {isExpandedPart2
                            ? <KeyboardArrowDown />
                            : <KeyboardArrowUp />}
                        </IconButton>
                      </Tooltip>
                    </div>
                    {isExpandedPart2
                      ? <ClauseCheckboxGroup
                        clauseOptions={sortBy(selectedClauses.filter((clause) => !/QD/.test(clause.qc)), 'qc')}
                        disabled={locks.form}
                      />
                      : null}
                  </>
                )}

                {((IS_TSME() && locks.form) || IS_EXH_ADMIN()) && (
                  <SignatureBlock
                    buttonText='Submit'
                    name='tsme'
                    variant="green"
                    value={values.tsme}
                    searchProps={{
                      disabled: locks.form,
                    }}
                    title='P-Technical Subject Matter Expert'
                    userField='search'
                  >
                  </SignatureBlock>
                )}
                <SubmitButtons
                  editMode={Boolean(editMode)}
                  locked={locks.form}
                  isSubmitting={isSubmitting}
                  onCancel={cancelEdit}
                  onSave={!locks.form
                    ? (event) => {
                      save_only = true;
                      submitForm(event);
                    } : null}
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
                {(submitted) && (
                  <InvalidFormMessage errors={errors} />
                )}
              </Form >
            </>;
          }}
        </Formik>
      )
      }
    </ExhibitHPage >
  );
}

export default ExhibitHForm;
