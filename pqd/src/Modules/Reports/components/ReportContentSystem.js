import React, { useEffect, useState } from 'react';
import dot from 'dot-object';
import isEmpty from 'lodash.isempty';
import { Link } from 'react-router-dom';

import Chart from './CustomChart';
import PageTitle from '../../../components/PageTitle';
import { Button, Loader } from '../../../components/controls';

import {
  capitalize,
  exportToExcel,
  formatRecordsForTable
} from '../utils/helpers';
import {
  Paper,
  FormControl,
  FormControlLabel,
  FormLabel,
  Table,
  TableBody,
  TableHead,
  TableCell as Cell,
  TableRow as Row,
  Radio,
  RadioGroup,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  body: {
    '& tr:nth-child(2n) td': {
      backgroundColor: theme.palette.light,
    },
  },
  buttonWrapper: {
    marginBottom: theme.spacing(),
  },
  chartWrapper: {
    width: '100vw',
    height: '75vh'
  },
  field: {
    verticalAlign: 'top',
  },
  formControl: {
    marginRight: theme.spacing(2),
  },
  header: {
    backgroundColor: theme.palette.dark,
    color: theme.palette.light,
    whiteSpace: 'nowrap',
    fontWeight: 'bold',
  },
  loader: {
    padding: theme.spacing(4),
  },
  optionsForm: {
    width: 'fit-content',
    padding: theme.spacing(),
  },
  pageSubHeader: {
    width: `99vw`,
    padding: theme.spacing(1),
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

const ReportContentSystem = ({ data, report, update, id }) => {

  // State variables
  const [chartData, setChartData] = useState(report.formatDataForChart(data)[0]);
  const [excelData, setExcelData] = useState([]);
  const [tableHeaders, setTableHeaders] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reportOptions, setReportOptions] = useState(report.reportOptions);
  const [blockUpdate, setBlockUpdate] = useState(false);

  // Effect to run when the component mounts
  useEffect(() => {
    if (blockUpdate) {
      setBlockUpdate(false);
    } else {
      formatData();
    }
  }, []);

  // Function to format the data
  const formatData = async () => {
    // get the chart data list of records
    const [chartDataTemp, records] = report.formatDataForChart(data);
    setChartData(chartDataTemp);
    // get headers and records for table display
    const [tableHeadersTemp, tableDataTemp] = formatRecordsForTable(records, report?.inputData?.order);

    // prep data for excel exporting
    const excelDataTemp = [tableHeadersTemp.map((h) => h.humanName), ...tableDataTemp];
    setBlockUpdate(true);
    setExcelData(excelDataTemp);
    setTableHeaders(tableHeadersTemp);
    setTableData(tableDataTemp);
  };

  /**
   * Changes the report options according to the grouping tools and re-runs the report
   * @param {Event} event The change event from the inputs
   */
  async function handleChange(event) {
    const { name, value } = event.target;
    setReportOptions({
      ...reportOptions,
      [name]: value,
    });

    setLoading(true);

    if (update) {
      await update({ ...reportOptions });
    }

    setLoading(false);
  };

  useEffect(() => {
    if (update) {
      update(reportOptions);
    }
  }, [reportOptions]);

  /**
   * Updates the Table data to show only the records that are represented by the
   * bar that was clicked.
   * @param {Array} levels The levels as a list to get the raw data selected
   */
  function onChartClick(label) {
     const systemReportMap = {
      SS: 'SS',
      SSS: 'SS',
      SHADS: 'SS',
      SMACS: 'SS',
      RS: 'RS',
      CC: 'CC',
      LTCC: 'LTCC',
      'ML-1': 'ML-1',
      'ML-2': 'ML-2',
      'ML-3': 'ML-3',
      'ML-4': 'ML-4',
    };
    label[1] = systemReportMap[label[1]]
    const dotString = label.join('.');
    const records = dot.pick(dotString, data);
   
    // get headers and records for table display
    const [tableHeaders, tableData] = formatRecordsForTable(records, report.inputData?.order);
    setTableHeaders(tableHeaders);
    setTableData(tableData);
    setBlockUpdate(true);
  };
  const { classes } = useStyles();
  console.log('reportOptions.timeframe', reportOptions.timeframe);
  return (
      <div>
        <div className={classes.pageHeader}>
          <PageTitle
            title={`${report.title}`}
            variant='h4'
            color='secondary'
          />
        </div>
        {loading
          ? <div className={classes.loader}><Loader /></div>
          : (
            <div className={classes.pageWrapper}>
              <div className={classes.chartWrapper}>
                <Chart
                  data={chartData}
                  onClick={onChartClick}
                  rawData={data}
                  {...report.chartProps}
                />
              </div>
              <div className={classes.pageSubHeader}>
                <PageTitle
                  title={`Form 2033 Records (${tableData?.length ?? 0})`}
                  color='secondary'
                  rightSide={
                    <Button
                      color='secondary'
                      onClick={() => exportToExcel(excelData, report.title)}
                      leftIcon='file-download'
                    >
                      Download raw data (Excel)
                    </Button>
                  }
                />
              </div>
              {isEmpty(tableData)
                ? <h3>No records found</h3>
                : (
                  <Table
                    stickyHeader
                    className={classes.table}
                  >
                    <TableHead>
                      <Row>
                        {tableHeaders.map((field) => (
                          <Cell
                            key={field.humanName}
                            className={classes.header}
                            classes={{ stickyHeader: classes.stickyHeader }}
                          >
                            {field.humanName}
                          </Cell>
                        ))}
                      </Row>
                    </TableHead>
                    <TableBody className={classes.body}>
                      {tableData.map((record, i) => (
                        <Row key={i}>
                          {record.map((field, j) => (
                            <Cell
                              key={`(${i}, ${j})`}
                              className={[classes.field, tableHeaders[j].type === 'textarea' && classes.textarea]}
                            >
                              {tableHeaders[j].humanName === 'Form 2033 (ID)'
                                ? <Link to={`/app/form2033/${field}`}>{field}</Link>
                                : tableHeaders[j].humanName === 'Status'
                                  ? capitalize(field)
                                  : field
                              }
                            </Cell>
                          ))}
                        </Row>
                      ))}
                    </TableBody>
                  </Table>
                  )
              }
            </div>
            )}
      </div>
  );
};

export default ReportContentSystem;
