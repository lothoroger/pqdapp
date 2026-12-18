// node modules
import { useSnackbar } from 'notistack';
import { makeStyles } from 'tss-react/mui';
import { Grid, Tooltip, TableRow, TableBody, TableCell, Typography, TableHead } from '@mui/material';
import Table from '../../components/Table';
import { useState, useEffect } from 'react';
import { Formik, Form } from 'formik';
import moment from 'moment';
import {
  TextField,
  UserSearch
} from '../../components/formik';

// local modules
import toolTipIcon from '../../images/tooltip_icon.png';
import { Loader } from '../../components/controls';

// utils
import AcceptancePlanAPI from './AcceptancePlanAPI';
import ExhibitHAPI from '../ExhibitH/ExhibitHAPI';
import FD104 from './components/FD104';
import FD103 from './components/FD103';
import FD102 from './components/FD102';

import { initializeForm } from './AcceptancePlanForm/helpers';
import { getDisplayId } from '../ExhibitH/ExhibitHForm/helpers';
import { IS_EXH_ADMIN, IS_TSME } from '../../utils/helpers';
import { NonTsmeUserAlert } from '../ExhibitH/components/NonTsmeUserAlert';

const useStyles = makeStyles()((theme) => ({
  watermark: {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%) rotate(45deg)', // Change the rotation angle to 45deg
    opacity: 0.5,
    pointerEvents: 'none',
  },

  noPageBreak: {
    pageBreakInside: 'avoid',
  },
}));

function AcceptancePlanPrintView(props) {
  const { id } = props.match.params;
  const [exHValues, setExHValues] = useState();
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(!!id);
  const [initialValues, setInitialValues] = useState(initializeForm());
  const { classes } = useStyles();

  // fetch the specific record if one was specified
  useEffect(() => {
    async function getAccData() {
      if (id) {
        const { data, error } = await AcceptancePlanAPI.get(id);
        if (error) {
          return enqueueSnackbar(error, { variant: 'error' });
        }

        setLoading(false);
        const initialValues = initializeForm(data);

        setInitialValues(initialValues);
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
    getAccData();
  }, [id, enqueueSnackbar]);

  // Handle submitting the form
  return (
    <>
    {loading && <Loader />}
    {!loading && initialValues && (
      <Grid style={{ width: '11in', margin: '0 auto', padding: '1in', backgroundColor: 'white' }} className={classes.noPageBreak}>
        {!IS_EXH_ADMIN() && !IS_TSME() ? <NonTsmeUserAlert /> : (
        <Formik
          initialValues={initialValues}
          enableReinitialize
        >
          {({ values, errors, isSubmitting, touched, submitForm }) => {
            // console.log('VALUES', values);
            // console.log('ERRORS', errors);
            // console.log('TOUCHED', touched);

            // Check if values has the EXH ID. If it does NOT then assign id otherwise values.id
            // eslint-disable-next-line no-unused-expressions
            const handleRendering = () => {
              if (exHValues?.procurement_type === 'IESL' &&
                exHValues.supplier_options?.Physical &&
                !(
                  exHValues.supplier_options?.Services ||
                  exHValues.supplier_options?.Software ||
                  exHValues.supplier_options?.Calibration
                )) {
                return <FD104 disabled={true} value={initialValues.FD104} name='FD104' exHValues={exHValues} parentValues={initialValues} printRender={true} noPageBreak={classes.noPageBreak} />;
              } else if ((exHValues?.procurement_type === 'DOE' ||
                exHValues?.procurement_type === 'LANL') &&
                exHValues.supplier_options?.Physical &&
                !(
                  exHValues.supplier_options?.Services ||
                  exHValues.supplier_options?.Software ||
                  exHValues.supplier_options?.Calibration
                )) {
                return <FD102 disabled={true} value={initialValues.FD102} name='FD102' exHValues={exHValues} parentValues={initialValues} printRender={true} noPageBreak={classes.noPageBreak} />;
              } else if (
                ((exHValues?.procurement_type === 'DOE' ||
                  exHValues?.procurement_type === 'LANL') &&
                  exHValues?.supplier_options?.Services &&
                  !(
                    exHValues.supplier_options?.Physical ||
                    exHValues.supplier_options?.Software
                  )) ||
                (exHValues?.supplier_options?.Calibration &&
                  exHValues.pqd_type === 'QL-2')
              ) {
                return <FD103 disabled={true} value={values.FD103} name='FD103' exHValues={exHValues} parentValues={values} printRender={true} />;
              }
            };

            values.acc_procurement_id = exHValues?.procurement_id;

            const formHeader = () => {
              if (initialValues.fd === 'FD104') {
                return <h2>Form IQPA-IQ-FD-104: Commercial Quality Receipt Inspection Plan and Criteria</h2>;
              }
              if (initialValues.fd === 'FD103') {
                return <h2>IQPA-IQ-FD-103: Procured Service Acceptance Plan and Criteria</h2>;
              }
              if (initialValues.fd === 'FD102') {
                return <h2>IQPA-IQ-FD-102: Procured Item Acceptance Plan and Criteria</h2>;
              }
            };
            return (
              <Form>
                <Grid container spacing={2}>
                  <Grid item xs={12} >
                    {formHeader()}
                  </Grid>
                  <Grid item xs={8}>
                    <TextField
                      name='acc_procurement_id'
                      label='Procurement ID'
                      disabled={true}
                      values={initialValues.acc_procurement_id}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      name='acc_pqd_type'
                      label='Quality Level (QL)'
                      disabled={true}
                      values={initialValues.acc_pqd_type}
                    />
                  </Grid>
                </Grid>
                {handleRendering()}
                {exHValues?.procurement_type === 'IESL' &&
                  exHValues?.supplier_options?.Services &&
                  !(
                    exHValues?.supplier_options?.Physical ||
                    exHValues?.supplier_options?.Software ||
                    exHValues?.supplier_options?.Calibration
                  ) && (

                    <h2>
                      The CGD or IQV plan is the acceptance plan, no
                      additional documents needed.
                    </h2>

                )}

                {exHValues?.supplier_options?.Services &&
                  exHValues?.supplier_options?.Physical &&
                  (

                    <h2>
                      No Acceptance Plan form available.
                      Create an Acceptance Plan for items and services as described in P841-1
                    </h2>

                  )
                }
                {values.fd !== 'FD103' && values.fd !== '' && (
                  <Grid container justifyContent='space-between' spacing={2}>
                    <Grid item xs={6}>
                      <UserSearch
                        label='Owning Manager'
                        name='om'
                        style={{ padding: '1rem', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)' }}
                        disabled={true}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <UserSearch
                        label='NCR Coordinator'
                        name='ncrc'
                        variant='blue'
                        disabled={true}
                        style={{ padding: '1rem', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)' }}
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
                            disabled={true}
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
                            disabled={true}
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
                {initialValues.status !== 'Approved' && <Typography variant='h1' className={classes.watermark}>DRAFT</Typography>}
                <Grid container justifyContent='space-between' style={{ marginTop: '50px', padding: '10px' }} className={classes.noPageBreak}>
                  <Grid item>
                    <span style={{ textAlign: 'left', fontSize: '1rem', fontWeight: '600' }}>Procurement ID #: {exHValues?.procurement_id}</span>
                  </Grid>
                  <Grid item>
                    <span style={{ textAlign: 'left', fontSize: '1rem', fontWeight: '600' }}>Exhibit H ID #: {getDisplayId(exHValues)}</span>
                  </Grid>
                  <Grid item>
                    <span style={{ textAlign: 'left', fontSize: '1rem', fontWeight: '600' }}>Acceptance Plan ID #: {initialValues?.acc_id}</span>
                  </Grid>
                  <div style={{ width: '100%' }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell style={{ fontWeight: '600' }}>Name and Z Number</TableCell>
                          <TableCell style={{ fontWeight: '600' }}>Signature and Date</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>
                            <span style={{ fontWeight: '600' }}>P-TSME:</span> {initialValues?.status === 'Approved' ? initialValues?.tsme?.user?.name : 'Pending'}
                            <br /><span style={{ fontWeight: '600' }}>Z Number:</span> {initialValues?.status === 'Approved' ? initialValues?.tsme.user?.z_number : 'Pending'}
                          </TableCell>
                          <TableCell>
                            <span style={{ fontWeight: '600' }}>P-TSME:</span> {initialValues?.status === 'Approved' ? initialValues?.tsme?.user?.name : 'Pending'}
                            <br /><span style={{ fontWeight: '600' }}>Date:</span> {initialValues?.status === 'Approved' ? moment(initialValues?.updated).format('LLL') : 'Pending'}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </Grid>
              </Form>
            );
          }}
        </Formik>)}
      </Grid>
    )}</>
  );
}

export default AcceptancePlanPrintView;
