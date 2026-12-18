import React, { useState, useEffect } from 'react';

import ReportContent from './components/ReportContent';
import ReportContentSystem from './components/ReportContentSystem';
import { Loader } from '../../components/controls';
import PageSlim from '../../pages/layouts/PageSlim';

import ReportAPI from './ReportAPI';
import UserGeneratedReport from './SystemReports/00_user_generated';
import { getSystemReport } from './SystemReports';
import { useTheme } from '@mui/material';
import { enqueueSnackbar } from 'notistack';

function ReportView({ match }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [report, setReport] = useState(null);
  const theme = useTheme();
  const styles = () => ({
    loader: {
      padding: theme.spacing(4),
    },
  });
  const classes = styles();
  const { id } = match.params;

  const loadReport = async (id) => {
    // retrieve the report input data
    const { data, error } = await ReportAPI.getReport(id);
    if (error) {
      return enqueueSnackbar(error, { variant: 'error' });
    }
    const reportInstance = new UserGeneratedReport(data);
    // save this report
    setReport(reportInstance);
    return reportInstance.generateInputData();
  };

  const runReport = async (inputData) => {
    console.log('Running report', inputData);

    // run the report
    const { data, error } = await ReportAPI.runReport(inputData);
    if (error) {
      return enqueueSnackbar(error, { variant: 'error' });
    }
    setData(data);
  };

  useEffect(() => {
    let inputData;
    const reportHandler = async () => {
      // check if the report is built in or if we need to fetch it
      if (id) {
        const systemReport = getSystemReport(id);

        console.log(systemReport);

        // report is built in
        if (systemReport) {
          inputData = systemReport.generateInputData();
          setReport(systemReport);
        } else {
          inputData = await loadReport(id);
        }
        // now run it
        await runReport(inputData);
      }
      document.title = 'PQD';
      setLoading(false);
    };
    reportHandler();
  }, [match.params]);
  return (
    <PageSlim>
      {loading
        ? <div style={classes.loader}><Loader /></div>
        : report instanceof UserGeneratedReport
          ? <ReportContent
              data={data.results}
              report={report}
            />
          : <ReportContentSystem
              data={data.results}
              report={report}
              update={(reportOptions) => runReport(report.generateInputData(reportOptions))}
              id={report.id}
            />
      }
    </PageSlim>
  );
};

export default ReportView;
