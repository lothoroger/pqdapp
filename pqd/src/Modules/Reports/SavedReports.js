import React, { useState, useEffect } from 'react';
import { Paper, Table, TableCell, TableHead, TableRow, TableBody } from '@mui/material';

import PageTitle from '../../components/PageTitle';
import { useSnackbar } from 'notistack';
import TableGrid from '../../components/TableGrid';
import { Page } from '../../pages/layouts';
import { Button, LinkButton, Loader } from '../../components/controls';
import ReportAPI from './ReportAPI';
import ReportsMenu from './components/ReportsMenu';

import systemReports from './SystemReports';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  head: {
    '& th': {
      backgroundColor: theme.palette.dark,
      color: theme.palette.light,
    },
  },
  body: {
    '& tr:nth-child(2n) td': {
      backgroundColor: theme.palette.light,
    },
  },
  lastCell: {
    textAlign: 'center',
  },
  link: {
    textDecoration: 'underline',
  },
  paper: {
    marginBottom: theme.spacing(3),
    overflowX: 'auto'
  },
  table: {
    minWidth: 650,
    '& td, & th': {
      padding: theme.spacing(),
    }
  },
}));

function SavedReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitMsg, setSubmitMsg] = useState('');
  const { enqueueSnackbar } = useSnackbar();
  const { classes } = useStyles();

  useEffect(() => {
    async function getReports() {
      try {
        const { data } = await ReportAPI.getAllReports();
        setReports(data);
        document.title = 'PQD';
        setLoading(false);
      } catch (error) {
        setLoadError(error);
        enqueueSnackbar(`Error: ${error}`, { variant: 'error' });
      }
    }
    getReports();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await ReportAPI.deleteReport(id);
        setReports(reports.filter((r) => r.id !== id));
        setSubmitMsg('Report Deleted');
      } catch (error) {
        console.error(error);
        setSubmitError(error);
      } finally {
        setDeleting(false);
      }
    }
  };

  return (
    <Page menuProps={{
      submenu: <>{<ReportsMenu />}</>
    }}>
      <PageTitle title='My Reports' />
      {submitMsg && (
        enqueueSnackbar(`Submitted: ${submitMsg}`, {
          variant: 'success',
        })
      )}
      {submitError && (
        enqueueSnackbar(`Error: ${submitError}`, {
          variant: 'error',
        })
      )}
      {loading
        ? <Loader />
        : loadError
          ? enqueueSnackbar(`Error: ${loadError}`, { variant: 'error' })
          : reports?.length === 0
            ? 'No saved reports found. If you would like to create a report click `New Report` in the menu.'
            : (
              <Paper className={classes.paper}>
                <Table className={classes.table}>
                  <TableHead className={classes.head}>
                    <TableRow>
                      <TableCell colSpan={8}>Title</TableCell>
                      <TableCell colSpan={4}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody className={classes.body}>
                    <TableGrid />
                    {reports?.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell colSpan={8}>{report.title}</TableCell>
                        <TableCell colSpan={4}>
                          <LinkButton
                            disabled={deleting}
                            leftIcon='chart-line'
                            to={`/app/form2033/reports/view/${report?.id}`}
                            variant='text'
                          >
                            Run
                          </LinkButton>
                          <LinkButton
                            disabled={deleting}
                            leftIcon='edit'
                            to={`/app/form2033/reports/builder/${report.id}`}
                            variant='text'
                          >
                            Edit
                          </LinkButton>
                          <Button
                            disabled={deleting}
                            leftIcon='times'
                            onClick={() => handleDelete(report.id)}
                            variant='text'
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
              )}
      <PageTitle title='System Reports' />
      <Paper className={classes.paper}>
        <Table className={classes.table}>
          <TableHead className={classes.head}>
            <TableRow>
              <TableCell colSpan={8}>Title</TableCell>
              <TableCell colSpan={4}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody className={classes.body}>
            <TableGrid />
            {systemReports?.map((report) => (
              <TableRow key={report.id}>
                <TableCell colSpan={8}>{report.title}</TableCell>
                <TableCell colSpan={4}>
                  <LinkButton
                    disabled={deleting}
                    leftIcon='chart-line'
                    to={`/app/form2033/reports/view/${report?.id}`}
                    variant='text'
                  >
                    Run
                  </LinkButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Page>
  );
}

export default SavedReports;
