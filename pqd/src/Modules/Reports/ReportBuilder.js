import { useState, useEffect } from 'react';
import cloneDeep from 'lodash.clonedeep';
import { Paper, Tabs, Tab, Typography, Grid } from '@mui/material';
import { Formik, Form } from 'formik';

import Fields from './components/Fields';
import FieldOrder from './components/FieldOrder';
import Filters from './components/Filters';
import ReportsToolbar from './components/ReportsToolbar';
import ReportContent from './components/ReportContent';
import Snackbar from '../../components/Snackbar';
import { Page } from '../../pages/layouts';
import { Loader } from '../../components/controls';

import fieldMap from './utils/fieldMap';
import ReportAPI from './ReportAPI';
import UserGeneratedReport from './SystemReports/00_user_generated';
import ShareDialog from './components/ShareDialog';
import { makeStyles } from 'tss-react/mui';
import ReportsMenu from './components/ReportsMenu';
import AlertDialog from '../../components/AlertDialog';
import FAIcon from '../../images/icons';
import { TextField } from '../../components/formik';

const ReportBuilder = (props) => {
  const [report, setReport] = useState();
  const [shareOpen, setShareOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState();
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [isTitleDialogOpen, setIsTitleDialogOpen] = useState(false);
  const [isSaveAs, setIsSaveAs] = useState(false);
  const [value, setValue] = useState(0);
  const [submitError, setSubmitError] = useState();
  const [submitMsg, setSubmitMsg] = useState();

  const useStyles = makeStyles()((theme) => ({
    noRecords: {
      textAlign: 'center',
    },
    icon: {
      opacity: '0',
      marginLeft: '8px',
      height: '42px',
      color: 'white'
    },
    iconContainer: {
      opacity: '0',
      borderLeft: 'solid 1px rgba(0, 0, 0, 0.87)',
      height: '42px',
      width: '42px',
      borderRadius: '0px 9px 9px 0px',
      backgroundColor: '#0070C1'
    },
    title: {
      cursor: 'pointer',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '16px',
      paddingLeft: '4px',
      fontWeight: '600',
      color: '#0070C1',
      border: '1px solid rgba(0, 0, 0, 0)',
      '&:hover': {
        border: 'solid 1px rgba(0, 0, 0, 0.87)',
        transition: 'border 1s',
        '& div': {
          transition: 'opacity 1s',
          opacity: '100',
        },
        '& svg': {
          transition: 'opacity 1s',
          opacity: '100',
        }
      },
    },
  }));
  const { classes } = useStyles();

  const initializeFields = () => {
    const fields = {};
    const order = [];

    Object.keys(fieldMap).forEach((section) => {
      const value = section !== 'signatures';
      const softwareownerExpection = true;
      fields[section] = { all: value };
      Object.keys(fieldMap[section]).forEach((field) => {
        if (section !== 'signatures' || field === 'softwareowner$name') {
          order.push(`${section}.${field}`);
          fields[section][field] = field === 'softwareowner$name' ? softwareownerExpection : value;
        } else {
          fields[section][field] = value;
        }
      });
    });

    return [fields, order];
  };

  const [initialFields, initialOrder] = initializeFields();
  const blankFilter = { field: null, value: undefined };
  const blankForm = {
    filters: [cloneDeep(blankFilter)],
    fields: initialFields,
    order: initialOrder,
    title: 'New Report',
  };
  const [initialValues, setInitialValues] = useState(blankForm);
  const { id } = props.match.params;
  useEffect(() => {
    if (id) {
      loadReport(id);
    } else {
      setLoading(false);
    }
    document.title = 'PQD';
  }, [id]);

  useEffect(() => {
    if (!loading) {
      if (id !== initialValues?.id) {
        if (id) {
          loadReport(id);
        } else {
          setInitialValues(blankForm);
        }
      }
    }
  }, [id, loading, initialValues]);

  const loadReport = async (id) => {
    setLoading(true);

    const { data, error } = await ReportAPI.getReport(id);
    if (error) {
      console.error(error);
      setSubmitError(error);
      setLoading(false);
    } else {
      setInitialValues(data);
      setLoading(false);
    }
    // Closes dialog when new report is loaded
    setIsTitleDialogOpen(false);
  };

  const runReport = async (values, formik) => {
    setRunning(true);

    const { data, error } = await ReportAPI.runReport(values);
    const report = new UserGeneratedReport(values);

    if (error) {
      console.error(error);
      setSubmitError(error);
      setRunning(false);
      formik.setSubmitting(false);
    } else {
      setData(data);
      setInitialValues(values);
      setReport(report);
      setRunning(false);
      formik.setSubmitting(false);
    }
  };

  // saveReport Handles both 'Save' and 'Save As' via state: isSaveAs Boolean
  // AlertDialog component onAccept action calls saveReport regardless
  // 'Save' button calls saveReport directly
  const saveReport = async (values) => {
    setSaving(true);
    if (isSaveAs) {
      const data = { ...values };
      const { data: newId, error } = await ReportAPI.saveReport(data);
      if (error) {
        console.error(error);
        setSubmitError(error);
        setSaving(false);
      } else {
        setInitialValues({ ...data, id: newId });
        setSaving(false);
        setSubmitMsg('New report saved');
        setIsSaveAs(false);
      }
    } else {
      const { error } = await ReportAPI.updateReport(values);
      if (error) {
        console.error(error);
        setSubmitError(error);
        setSaving(false);
      } else {
        setSubmitMsg('Report Saved');
        setSaving(false);
      }
    }
    setIsTitleDialogOpen(false);
  };

  // saveReportAs just handle states changes and opens the Dialog
  const saveReportAs = async () => {
    setSaving(true);
    setIsTitleDialogOpen(true);
    setIsSaveAs(true);
  };

  if (loading) {
    return (
      <Page pageType='Reports'>
        <Loader />
      </Page>
    );
  }

  if (report) {
    return (
      <ReportContent
        data={data.results}
        report={report}
        onBack={() => setReport(null)}
        preview
      />
    );
  }

  return (
    <Page pageType='Reports' menuProps={{ onNewReport: () => setInitialValues(blankForm), submenu: <>{<ReportsMenu />}</> }}>
      <ShareDialog
        routeMatch={props.match}
        handleClose={() => setShareOpen(false)}
        open={shareOpen}
      />
      <Snackbar
        onClose={() => setSubmitMsg(undefined)}
        message={submitMsg}
        variant='success'
      />
      <Snackbar
        onClose={() => setSubmitError(undefined)}
        message={submitError}
        variant='error'
      />
      <Formik
        enableReinitialize
        initialValues={initialValues}
        onSubmit={runReport}
      >
        {({ values, errors, touched, isSubmitting, submitForm, setFieldValue }) => {
          console.log('VALUES', values);
          // console.log('TOUCHED', touched)
          // console.log('ERRORS', errors)
          return (
          <>
            <ReportsToolbar
              values={values}
              onSubmit={submitForm}
              onSave={() => saveReport(values)}
              onSaveAs={() => saveReportAs()}
              onShare={() => setShareOpen(true)}
              running={running}
              saving={saving}
            />
              <div
                className={classes.title}
                onClick={() => setIsTitleDialogOpen(true)}
              >
                <Typography variant='h4' style={{ fontWeight: 'bold' }}>
                  {values?.title}
                </Typography>
                <div className={classes.iconContainer}><FAIcon className={classes.icon} icon='edit' size='lg'/></div>
              </div>
            <Paper>
              <AlertDialog
                  open={isTitleDialogOpen}
                  onClose={() => {
                    setIsTitleDialogOpen(false);
                    setIsSaveAs(false);
                    setSaving(false);
                  }}
                  onAccept={() => saveReport(values)}
                  title={
                    <Grid item xs={12} style={{ minWidth: '500px' }}>
                      <Typography
                        variant='h5'
                        style={{
                          color: '#0070C1',
                          textDecoration: 'underline',
                          marginBottom: '16px'
                        }}
                      >
                        {isSaveAs ? 'Create New Report' : 'Update Report Title'}
                      </Typography>
                    </Grid>
                  }
                  content={
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        saveReport(values);
                      }}
                    >
                      <Grid item xs={12}>
                        <TextField
                          label={
                            isSaveAs
                              ? 'Please enter new report title'
                              : 'Please enter the new title for this existing report'
                          }
                          name={'title'}
                          value={values.title}
                        />
                      </Grid>
                    </form>
                  }
                />
              <Form>
                <Tabs
                  value={value}
                  onChange={(e, newValue) => setValue(newValue)}
                  indicatorColor='secondary'
                  textColor='primary'
                  variant='fullWidth'
                  aria-label='full width tabs example'
                >
                  <Tab label='Filters' />
                  <Tab label='Fields' />
                  <Tab label='Order' />
                </Tabs>
                {value === 0 && (
                  <Filters
                    blankRow={blankFilter}
                    name='filters'
                    values={values.filters}
                    panelProps={{ value, index: 0 }}
                    initialValues={initialValues}
                  />
                )}
                {value === 1 && (
                  <Fields
                    name='fields'
                    values={values}
                    panelProps={{ value, index: 1 }}
                  />
                )}
                {value === 2 && (
                  <FieldOrder
                    name='order'
                    values={values}
                    panelProps={{ value, index: 2 }}
                  />
                )}
              </Form>
            </Paper>
          </>
          );
        }}
      </Formik>
    </Page>
  );
};

export default ReportBuilder;
