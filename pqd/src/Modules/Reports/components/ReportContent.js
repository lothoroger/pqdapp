import isEmpty from 'lodash.isempty';
import { Grid, Table, TableBody, TableHead, TableRow, TableCell } from '@mui/material';
import { Link } from 'react-router-dom';

import PageTitle from '../../../components/PageTitle';
import { Button } from '../../../components/controls';

import {
  capitalize,
  exportToExcel,
  formatRecordsForTable
} from '../utils/helpers';
import { makeStyles } from 'tss-react/mui';

const ReportContent = ({ data, onBack, preview, report }) => {
  const useStyles = makeStyles()((theme) => ({
    body: {
      '& tr:nth-child(2n) td': {
        backgroundColor: theme.palette.light,
      },
    },
    buttonWrapper: {
      marginBottom: theme.spacing(4),
    },
    field: {
      verticalAlign: 'top',
      whiteSpace: 'pre-wrap'
    },
    header: {
      backgroundColor: theme.palette.dark,
      color: theme.palette.light,
      whiteSpace: 'nowrap',
      fontWeight: 'bold',
    },
    pageWrapper: {
    },
    pageHeader: {
      backgroundColor: 'white',
      padding: theme.spacing(4),
      paddingBottom: theme.spacing(2),
    },
    stickyHeader: {
      top: 64,
    },
    table: {
      tableLayout: 'auto',
    },
    textarea: {
      whiteSpace: 'break-spaces',
      minWidth: 500,
      maxWidth: 500,
    },
  }));
  const { classes } = useStyles();

  console.log('report data', data, report);

  // get headers and records for table display
  const [tableHeaders, tableData] = formatRecordsForTable(data, report.inputData.order);
  // prep data for excel exporting
  const excelData = [tableHeaders.map((h) => h.humanName), ...tableData];

  const displayhandler = (tableHeader, field) => {
    if (tableHeader === 'Form 2033 (ID)') {
      return (<Link to={`/app/form2033/${field}`}>{field}</Link>);
    }
    // if (tableHeader === 'Status') {
    //   return capitalize(field);
    // }
    return field;
  };

  return (
      <div>
        <div className={classes.pageHeader}>
          <Grid container justifyContent='space-between' className={classes.buttonWrapper}>
            {onBack &&
              <Grid item>
                <Button
                  color='primary'
                  onClick={onBack}
                  leftIcon='arrow-left'
                >
                  Go Back
                </Button>
              </Grid>
            }
            <Grid item>
              <Button
                color='secondary'
                onClick={() => exportToExcel(excelData, report.title)}
                leftIcon='file-download'
              >
                Download raw data (Excel)
              </Button>
            </Grid>
          </Grid>
          <PageTitle
            title={`${report.title} (${tableData.length})`}
            variant='h4'
            color='secondary'
          />
        </div>
        <div className={classes.pageWrapper}>
          {isEmpty(tableData)
            ? <h3>No records found</h3>
            : (
              <Table
                stickyHeader
                className={classes.table}
              >
                <TableHead className={classes.header}>
                  <TableRow>
                    {tableHeaders.map((field) => (
                      <TableCell
                        key={field.humanName}
                        className={classes.header}
                        classes={!preview ? { stickyHeader: classes.stickyHeader } : {}}
                      >
                        {field.humanName}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody className={classes.body}>
                  {tableData.map((record, i) => (
                    <TableRow key={i}>
                      {record.map((field, j) => (
                        <TableCell
                          key={`(${i}, ${j})`}
                          className={[classes.field, tableHeaders[j].type === 'textarea' && classes.textarea]}
                        >
                          {displayhandler(tableHeaders[j].humanName, field)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              )
          }
        </div>
      </div>
  );
};

export default ReportContent;
