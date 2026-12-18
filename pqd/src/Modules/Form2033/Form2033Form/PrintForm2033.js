// node modules
import { useSnackbar } from 'notistack';
import { makeStyles } from 'tss-react/mui';
import { useState, useEffect } from 'react';
import moment from 'moment';
import { Loader } from '../../../components/controls';
import {
  generalCriteria,
  software_criteria,
  software_risk1,
  software_risk2,
  software_type_spelled_outSS,
} from './constants';
// utils
import Form2033API from '../Form2033API';
import { getDisplayId, printRevHistory, softwareGradeSummary } from './helpers';
import isEmpty from 'lodash.isempty';
// import Table from '../../../components/Table';
import {
  Table,
  TableRow as Row,
  TableBody as Body,
  TableCell,
  Typography,
} from '@mui/material';

import RevisionHistory from '../components/RevisionHistory';

const useStyles = makeStyles()((theme) => ({
  // Styled components using @mui/system
  paper: {
    marginBottom: theme.spacing(6),
    overflowX: 'auto',
  },
  sectionTitle: {
    marginBottom: theme.spacing(2),
    fontWeight: 'bold',
  },
  table: {
    border: '1px solid black',
    borderRadius: '10px',
    borderCollapse: 'separate',
    pageBreakInside: 'auto',
    breakInside: 'avoid',
    marginTop: '10px',
  },
  header: {
    color: '#000f7e',
    fontWeight: 'bold',
    padding: 0,
  },
  tableCellHeader: {
    paddingTop: '5px',
    paddingBottom: '5px',
    borderBottom: '1px solid grey',
  },
  tableCellSubHeaderMiddle: {
    paddingTop: '5px',
    paddingBottom: '5px',
    borderBottom: '1px solid lightgrey',
    borderLeft: '1px solid lightgrey',
    borderRight: '1px solid lightgrey',
  },
  tableCellSubHeaderRight: {
    paddingTop: '5px',
    paddingBottom: '5px',
    borderBottom: '1px solid lightgrey',
    borderRight: '1px solid lightgrey',
  },
  tableCellSubHeaderLeft: {
    paddingTop: '5px',
    paddingBottom: '5px',
    borderBottom: '1px solid lightgrey',
    borderLeft: '1px solid lightgrey',
  },
  tableCellSubHeader: {
    paddingTop: '5px',
    paddingBottom: '5px',
    borderBottom: '1px solid lightgrey',
  },
  tableCell: {
    paddingTop: '5px',
    paddingBottom: '5px',
    borderRadius: '10px',
  },
  tableCellRight: {
    paddingTop: '5px',
    paddingBottom: '5px',
    borderRight: '1px solid lightgrey',
    borderBottomLeftRadius: '10px',
  },
  tableCellMiddleRow: {
    paddingTop: '5px',
    paddingBottom: '5px',
  },
  label: {
    fontWeight: 'bold',
    textDecoration: 'underline'
  },
  watermark: {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%) rotate(45deg)', // Change the rotation angle to 45deg
    opacity: 0.5,
    zIndex: theme.zIndex.tooltip,
    pointerEvents: 'none',
  },
}));

function PrintForm2033(props) {
  const { id } = props.match.params;
  const { enqueueSnackbar } = useSnackbar();
  const [form2033, setForm2033] = useState({});
  const [loading, setLoading] = useState(!!id);
  const { classes } = useStyles();

  useEffect(() => {
    async function getInitialValues() {
      if (id) {
        const { data, error } = await Form2033API.get(id);

        if (error) {
          return enqueueSnackbar(`Error: ${error}`, { variant: 'error' });
        }
        setForm2033(data);
        setLoading(false);
      }
    }

    getInitialValues();
    document.title = `${id}`;
  }, [id, enqueueSnackbar]);

  const {
    software_name,
    software_type,
    software_state,
    version,
    description,
    general_criteria,
    isULDA,
    ltcc,
    not_ltcc,
    softwareowner,
    rlm,
    ulda,
    ulda_type,
    sme,
    general_criteria_comments,
    srl,
    status,
    revision_history,
    __v,
  } = form2033;
  const checkboxFilter = (checkboxValues, constant, general) => {
    if (!isEmpty(checkboxValues, constant) && !general) {
      return constant
        .filter((label) => checkboxValues?.[label[1]])
        .map((label) => (
          <li key={label} style={{ width: '80%', marginBottom: '5px' }}>
            {label[0]}
          </li>
        ));
    }
    const generalNotltccSelection = constant.filter(
      (label) => checkboxValues?.[label[1]] && /_/.test(label[1])
    );
    const generalLtccSelection = constant.filter(
      (label) => checkboxValues?.[label[1]] && !/_/.test(label[1])
    );
    return (
      <>
        {generalNotltccSelection.length > 0 && (
          <>
            <div style={{ borderBottom: '1px solid grey' }}>
              The software will be directly or indirectly used for the design,
              analysis, or operation of the following:
            </div>
            <ul
              style={{
                listStyle: 'none',
                marginTop: '5px',
                marginBottom: `${generalLtccSelection.length > 0 ? '30px' : '5px'}`,
                paddingLeft: '20px',
              }}
            >
              {generalNotltccSelection.map((label) => (
                  <li key={label} style={{ width: '80%', marginBottom: '5px' }}>
                    {label[0]}
                  </li>
              ))}
            </ul>
          </>
        )}
        {generalLtccSelection.length > 0 && (
          <>
            <div style={{ borderBottom: '1px solid grey' }}>
              The software meets or performs the following functions:
            </div>
            <ul
              style={{
                listStyle: 'none',
                marginTop: '5px',
                marginBottom: '5px',
                paddingLeft: '20px',
              }}
            >
              {generalLtccSelection.map((label) => (
                  <li key={label} style={{ width: '80%', marginBottom: '5px' }}>
                    {label[0]}
                  </li>
              ))}
            </ul>
          </>
        )}
      </>
    );
  };

  const sqaLabel = {
    P1040: 'P1040, Software Quality Management',
    STD_342:
      'STD-342-100, Engineering Standards Manual (ESM), Chapter 21-Software',
  };
  const softwareRiskConstant =
    software_type !== 'RS' && software_type !== 'CC'
      ? software_risk1
      : software_risk2;
  return (
    <>
      {loading && <Loader />}
      {!loading && (
        <>
          {status !== 'Completed' && (
            <Typography variant="h1" className={classes.watermark}>
              DRAFT
            </Typography>
          )}
          <Typography variant="h3" className={classes.header}>
            {getDisplayId(form2033)}
          </Typography>
          <Table className={classes.table}>
            <Row>
              <TableCell colSpan={12} className={classes.tableCellHeader}>
                <Typography
                  varient="h2"
                  style={{ color: '#D15900' }}
                  className={classes.header}
                >
                  Software Grade Level
                </Typography>
              </TableCell>
            </Row>
            <Row>
              <TableCell colSpan={12} className={classes.tableCell}>
                <Typography>
                  This software is graded as {softwareGradeSummary(form2033)}.
                </Typography>
              </TableCell>
            </Row>
          </Table>
          <Table className={classes.table}>
            <Body>
              <TableCell colSpan={12} className={classes.tableCellHeader}>
                <Typography varient="h3" className={classes.header}>
                  Software Identification
                </Typography>
              </TableCell>
              <Row>
                <TableCell colSpan={5} className={classes.tableCellSubHeader}>
                  <Typography variant='body' className={classes.label}>
                    Software Name
                  </Typography>
                </TableCell>
                <TableCell
                  colSpan={5}
                  className={classes.tableCellSubHeaderMiddle}
                >
                  <Typography variant='body' className={classes.label}>
                    Software Description
                  </Typography>
                </TableCell>
                
                <TableCell colSpan={5} className={classes.tableCellSubHeader}>
                  <Typography variant="body" className={classes.label}>
                    Software Operational Status
                  </Typography>
                </TableCell>
              </Row>
              <Row>
                <TableCell colSpan={5} className={classes.tableCell}>
                  {software_name}
                </TableCell>
                <TableCell
                  colSpan={5}
                  className={classes.tableCellSubHeaderMiddle}
                >
                  {description}
                </TableCell>
                <TableCell colSpan={2} className={classes.tableCell}>
                  {version}
                </TableCell>
                 <TableCell colSpan={2} className={classes.tableCell}>
                  {software_state}
                </TableCell>
              </Row>
            </Body>
          </Table>
          {/* General Software Criteria */}
          <Table className={classes.table}>
            <Body>
              <Row>
                <TableCell colSpan={12} className={classes.tableCellHeader}>
                  <Typography varient="h3" className={classes.header}>
                    General Software Criteria
                  </Typography>
                </TableCell>
              </Row>
              <Row>
                <TableCell
                  colSpan={12}
                  className={
                    general_criteria_comments !== ''
                      ? classes.tableCellMiddleRow
                      : classes.tableCell
                  }
                >
                  {checkboxFilter(general_criteria, generalCriteria, true)}
                </TableCell>
              </Row>
              {general_criteria_comments !== '' && (
                <>
                  <Row>
                    <TableCell
                      colSpan={12}
                      className={classes.tableCellSubHeader}
                    >
                      <Typography variant='body' className={classes.label}>General Software Criteria - Comments</Typography>
                    </TableCell>
                  </Row>
                  <Row>
                    <TableCell colSpan={12} className={classes.tableCell}>
                      {general_criteria_comments}
                    </TableCell>
                  </Row>
                </>
              )}
            </Body>
          </Table>
          {/* LTCC Fake SQA */}
          {ltcc && (
            <Table className={classes.table}>
              <Body>
                <Row>
                  <TableCell colSpan={12} className={classes.tableCellHeader}>
                    <Typography varient="h3" className={classes.header}>
                      SQA Procedure
                    </Typography>
                  </TableCell>
                </Row>
                <Row>
                  <TableCell colSpan={12} className={classes.tableCell}>
                    {sqaLabel.P1040}
                  </TableCell>
                </Row>
              </Body>
            </Table>
          )}
          {/* Not LTCC */}
          {!ltcc && (
            <>
              {/* Software Description */}
              <Table className={classes.table}>
                <Body>
                  <Row>
                    <TableCell colSpan={12} className={classes.tableCellHeader}>
                      <Typography varient="h3" className={classes.header}>
                        Software Description
                      </Typography>
                    </TableCell>
                  </Row>
                  <Row>
                    <TableCell
                      colSpan={6}
                      className={classes.tableCellSubHeaderRight}
                    >
                      <Typography variant='body' className={classes.label}>
                        What will the software be used for?
                      </Typography>
                    </TableCell>
                    <TableCell
                      colSpan={6}
                      className={classes.tableCellSubHeader}
                    >
                      <Typography variant='body' className={classes.label}>
                        Where will the software be used?
                      </Typography>
                    </TableCell>
                  </Row>
                  <Row>
                    <TableCell colSpan={6} className={classes.tableCellRight}>
                      {not_ltcc.sd_use}
                    </TableCell>
                    <TableCell colSpan={6} className={classes.tableCell}>
                      {not_ltcc.sd_where}
                    </TableCell>
                  </Row>
                </Body>
              </Table>
              {/* Selection of LANL SQA Procedure */}
              <Table className={classes.table}>
                <Body>
                  <Row>
                    <TableCell colSpan={12} className={classes.tableCellHeader}>
                      <Typography varient="h3" className={classes.header}>
                        SQA Procedure
                      </Typography>
                    </TableCell>
                  </Row>
                  <Row>
                    <TableCell colSpan={12} className={classes.tableCell}>
                      {sqaLabel[not_ltcc.sqa]}
                    </TableCell>
                  </Row>
                </Body>
              </Table>
              {/* Designation of Software Kind */}
              <Table className={classes.table}>
                <Body>
                  <Row>
                    <TableCell colSpan={12} className={classes.tableCellHeader}>
                      <Typography varient="h3" className={classes.header}>
                        Software Kind
                      </Typography>
                    </TableCell>
                  </Row>
                  <Row>
                    <TableCell colSpan={12} className={classes.tableCell}>
                      {not_ltcc.software_designation}
                    </TableCell>
                  </Row>
                </Body>
              </Table>
              {/* Software Type */}
              <Table className={classes.table}>
                <Body>
                  <Row>
                    <TableCell colSpan={12} className={classes.tableCellHeader}>
                      <Typography varient="h3" className={classes.header}>
                        Software Type Criteria
                      </Typography>
                    </TableCell>
                  </Row>
                  <Row>
                    <TableCell
                      colSpan={12}
                      className={classes.tableCellMiddleRow}
                    >
                      <ul
                        style={{
                          listStyle: 'none',
                          marginTop: '5px',
                          marginBottom: '5px',
                          paddingLeft: '20px',
                        }}
                      >
                        {checkboxFilter(
                          not_ltcc.software_criteria,
                          software_criteria
                        )}
                      </ul>
                    </TableCell>
                  </Row>
                  {not_ltcc.software_criteria_comments !== '' && (
                    <>
                      <Row>
                        <TableCell
                          colSpan={12}
                          className={classes.tableCellSubHeader}
                        >
                          <Typography variant='body' className={classes.label}>
                            Software Type Criteria - Comments
                          </Typography>
                        </TableCell>
                      </Row>
                      <Row>
                        <TableCell
                          colSpan={12}
                          className={classes.tableCellMiddleRow}
                        >
                          {not_ltcc.software_criteria_comments}
                        </TableCell>
                      </Row>
                    </>
                  )}
                  <Row>
                    <TableCell className={classes.tableCell}>
                      <Typography
                        style={{
                          color: '#D15900',
                          fontSize: '0.85rem',
                          fontWeight: '600',
                          borderRadius: '10px',
                        }}
                      >
                        Software Type is{' '}
                        {software_type_spelled_outSS[software_type]}.
                      </Typography>
                    </TableCell>
                  </Row>
                </Body>
              </Table>
              {/* Nuclear and Radiological Facilities and Facility Application FOD */}
              {software_type !== 'CC' && software_type !== 'RS' && (
                <Table className={classes.table}>
                  <Body>
                    <Row>
                      <TableCell
                        colSpan={12}
                        className={classes.tableCellHeader}
                      >
                        <Typography varient="h3" className={classes.header}>
                          Nuclear and Radiological Facilities and Facility
                          Application FOD
                        </Typography>
                      </TableCell>
                    </Row>
                    <Row>
                      <TableCell colSpan={12} className={classes.tableCell}>
                        <ul style={{ marginTop: '5px', marginBottom: '5px' }}>
                          {not_ltcc.building_tas.map((building) => (
                            <li
                              style={{ marginBottom: '5px' }}
                              key={building.label}
                            >
                              {building.label}
                            </li>
                          ))}
                        </ul>
                      </TableCell>
                    </Row>
                  </Body>
                </Table>
              )}
              {/* Software Risk Level Criteria */}
              {software_type !== 'CC' && (
                <Table className={classes.table}>
                  <Body>
                    <Row>
                      <TableCell
                        colSpan={12}
                        className={classes.tableCellHeader}
                      >
                        <Typography varient="h3" className={classes.header}>
                          Software Risk Level Criteria
                        </Typography>
                      </TableCell>
                    </Row>
                    <Row>
                      <TableCell
                        colSpan={12}
                        className={classes.tableCellMiddleRow}
                      >
                        <ul
                          style={{
                            listStyle: 'none',
                            marginTop: '5px',
                            marginBottom: '5px',
                            paddingLeft: '20px',
                          }}
                        >
                          {checkboxFilter(
                            not_ltcc.software_risk,
                            softwareRiskConstant
                          )}
                        </ul>
                      </TableCell>
                    </Row>
                    <Row>
                      <TableCell
                        colSpan={12}
                        className={
                          not_ltcc.srl_comments !== ''
                            ? classes.tableCellMiddleRow
                            : classes.tableCell
                        }
                      >
                        <Typography
                          style={{
                            color: '#D15900',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            borderRadius: '10px',
                          }}
                        >
                          Software Risk Level (SRL) is {srl}.
                        </Typography>
                      </TableCell>
                    </Row>
                    {not_ltcc.srl_comments !== '' && (
                      <>
                        <Row>
                          <TableCell
                            colSpan={12}
                            className={classes.tableCellMiddleRow}
                          >
                            {' '}
                            <Typography
                              variant='body'
                              className={classes.label}
                            >
                              Software Risk Level - Comments
                            </Typography>
                          </TableCell>
                        </Row>
                        <Row>
                          <TableCell className={classes.tableCell}>
                            {not_ltcc.srl_comments}
                          </TableCell>
                        </Row>
                      </>
                    )}
                  </Body>
                </Table>
              )}
              {/* ESM Chapter 21 Additional Grading Criteria */}
              {not_ltcc.sqa === 'STD_342' && (
                <Table className={classes.table}>
                  <Body>
                    <Row>
                      <TableCell
                        colSpan={12}
                        className={classes.tableCellHeader}
                      >
                        <Typography varient="h3" className={classes.header}>
                          ESM Chapter 21 Additional Grading Criteria
                        </Typography>
                      </TableCell>
                    </Row>
                    <Row>
                      <TableCell
                        colSpan={4}
                        className={classes.tableCellSubHeader}
                      >
                        <Typography variant='body' className={classes.label}>
                          Software ID
                        </Typography>
                      </TableCell>
                      <TableCell
                        colSpan={4}
                        className={classes.tableCellSubHeaderMiddle}
                      >
                        <Typography variant='body' className={classes.label}>
                          Management Level
                        </Typography>
                      </TableCell>
                      <TableCell
                        colSpan={4}
                        className={classes.tableCellSubHeader}
                      >
                        <Typography variant='body' className={classes.label}>
                          SSC Status
                        </Typography>
                      </TableCell>
                    </Row>
                    <Row>
                      <TableCell colSpan={4} className={classes.tableCell}>
                        {not_ltcc.esm_software_id}
                      </TableCell>
                      <TableCell
                        colSpan={4}
                        className={classes.tableCellSubHeaderMiddle}
                      >
                        {not_ltcc.esm_management_level}
                      </TableCell>
                      <TableCell colSpan={4} className={classes.tableCell}>
                        {not_ltcc.esm_ssc_status}
                      </TableCell>
                    </Row>
                  </Body>
                </Table>
              )}
            </>
          )}
          <Table className={classes.table}>
            <Row>
              <TableCell colSpan={12} className={classes.tableCellHeader}>
                <Typography
                  varient="h2"
                  style={{ color: '#D15900' }}
                  className={classes.header}
                >
                  Software Grade Level
                </Typography>
              </TableCell>
            </Row>
            <Row>
              <TableCell colSpan={12} className={classes.tableCell}>
                <Typography>
                  This software is graded as {softwareGradeSummary(form2033)}.
                </Typography>
              </TableCell>
            </Row>
          </Table>
          <Table className={classes.table}>
            <Body>
              <Row>
                <TableCell colSpan={12} className={classes.tableCellHeader}>
                  <Typography varient="h3" className={classes.header}>
                    Software Owner
                  </Typography>
                </TableCell>
              </Row>
              <Row>
                <TableCell
                  colSpan={3}
                  style={{ width: '25%' }}
                  className={classes.tableCellSubHeaderRight}
                >
                  <Typography variant='body' className={classes.label}>Name</Typography>
                </TableCell>
                <TableCell
                  colSpan={3}
                  style={{ width: '25%' }}
                  className={classes.tableCellSubHeaderRight}
                >
                  <Typography variant='body' className={classes.label}>Z Number</Typography>
                </TableCell>
                <TableCell
                  colSpan={3}
                  style={{ width: '25%' }}
                  className={classes.tableCellSubHeaderRight}
                >
                  <Typography variant='body' className={classes.label}>Status</Typography>
                </TableCell>
                <TableCell
                  colSpan={3}
                  className={classes.tableCellSubHeader}
                  style={{ width: '25%' }}
                  >
                  <Typography variant='body' className={classes.label}>Date</Typography>
                </TableCell>
              </Row>
              <Row>
                <TableCell colSpan={3} style={{ width: '25%' }} className={classes.tableCellRight}>
                  {softwareowner.user.name}
                </TableCell>
                <TableCell colSpan={3} style={{ width: '25%' }} className={classes.tableCellRight}>
                  {softwareowner.user.z_number}
                </TableCell>
                <TableCell colSpan={3} style={{ width: '25%' }} className={classes.tableCellRight}>
                  {softwareowner.status?.charAt(0).toUpperCase() +
                    softwareowner.status?.slice(1)}
                </TableCell>
                <TableCell colSpan={3} style={{ width: '25%' }} className={classes.tableCell}>
                  {moment(softwareowner.date).format('lll')}
                </TableCell>
              </Row>
            </Body>
          </Table>
          {!ltcc && (
            <>
              <Table className={classes.table}>
                <Body>
                  <Row>
                    <TableCell colSpan={12} style={{ width: '25%' }} className={classes.tableCellHeader}>
                      <Typography varient="h3" className={classes.header}>
                        Software Owner&lsquo;s RLM
                      </Typography>
                    </TableCell>
                  </Row>
                  <Row>
                    <TableCell
                      colSpan={3}
                      className={classes.tableCellSubHeaderRight}
                      style={{ width: '25%' }}
                    >
                      <Typography variant='body' className={classes.label}>Name</Typography>
                    </TableCell>
                    <TableCell
                      colSpan={3}
                      className={classes.tableCellSubHeaderRight}
                      style={{ width: '25%' }}
                    >
                      <Typography variant='body' className={classes.label}>
                        Z Number
                      </Typography>
                    </TableCell>
                    <TableCell
                      colSpan={3}
                      className={classes.tableCellSubHeaderRight}
                      style={{ width: '25%' }}
                    >
                      <Typography variant='body' className={classes.label}>Status</Typography>
                    </TableCell>
                    <TableCell
                      colSpan={3}
                      className={classes.tableCellSubHeader}
                      style={{ width: '25%' }}
                    >
                      <Typography variant='body' className={classes.label}>Date</Typography>
                    </TableCell>
                  </Row>
                  <Row>
                    <TableCell colSpan={3} className={classes.tableCellRight} style={{ width: '25%' }}>
                      {rlm.user?.name}
                    </TableCell>
                    <TableCell colSpan={3} className={classes.tableCellRight} style={{ width: '25%' }}>
                      {rlm.user?.z_number}
                    </TableCell>
                    <TableCell colSpan={3} className={classes.tableCellRight} style={{ width: '25%' }}>
                      {rlm?.status
                        ? rlm?.status?.charAt(0).toUpperCase() +
                          rlm.status?.slice(1)
                        : 'Pending'}
                    </TableCell>
                    <TableCell colSpan={3} className={classes.tableCell} style={{ width: '25%' }}>
                      {rlm.date ? moment(rlm.date).format('lll') : ''}
                    </TableCell>
                  </Row>
                </Body>
              </Table>
              {isULDA && (
                <Table className={classes.table}>
                  <Body>
                    <Row>
                      <TableCell
                        colSpan={12}
                        className={classes.tableCellHeader}
                        style={{ width: '25%' }}
                      >
                        <Typography varient="h3" className={classes.header}>
                          {ulda_type !== ''
                            ? `DA Approver: ${ulda_type}`
                            : 'DA Approver'}
                        </Typography>
                      </TableCell>
                    </Row>
                    <Row>
                      <TableCell
                        colSpan={3}
                        className={classes.tableCellSubHeaderRight}
                        style={{ width: '25%' }}
                      >
                        <Typography variant='body' className={classes.label}>Name</Typography>
                      </TableCell>
                      <TableCell
                        colSpan={3}
                        className={classes.tableCellSubHeaderRight}
                        style={{ width: '25%' }}
                      >
                        <Typography variant='body' className={classes.label}>
                          Z Number
                        </Typography>
                      </TableCell>
                      <TableCell
                        colSpan={3}
                        className={classes.tableCellSubHeaderRight}
                        style={{ width: '25%' }}
                      >
                        <Typography variant='body' className={classes.label}>
                          Status
                        </Typography>
                      </TableCell>
                      <TableCell
                        colSpan={3}
                        className={classes.tableCellSubHeader}
                        style={{ width: '25%' }}
                      >
                        <Typography variant='body' className={classes.label}>Date</Typography>
                      </TableCell>
                    </Row>
                    <Row>
                      <TableCell colSpan={3} className={classes.tableCellRight} style={{ width: '25%' }}>
                        {ulda.user?.name}
                      </TableCell>
                      <TableCell colSpan={3} className={classes.tableCellRight} style={{ width: '25%' }}>
                        {ulda.user?.z_number}
                      </TableCell>
                      <TableCell colSpan={3} className={classes.tableCellRight} style={{ width: '25%' }}>
                        {ulda?.status
                          ? ulda?.status.charAt(0).toUpperCase() +
                            ulda?.status.slice(1)
                          : 'Pending'}
                      </TableCell>
                      <TableCell colSpan={3} className={classes.tableCell} style={{ width: '25%' }}>
                        {ulda?.date ? moment(ulda.date).format('lll') : ''}
                      </TableCell>
                    </Row>
                  </Body>
                </Table>
              )}
              <Table
                className={classes.table}
                style={{ marginBottom: '100px' }}
              >
                <Body>
                  <Row>
                    <TableCell colSpan={12} className={classes.tableCellHeader} style={{ width: '25%' }}>
                      <Typography varient="h3" className={classes.header}>
                        SQA SME
                      </Typography>
                    </TableCell>
                  </Row>
                  <Row>
                      <TableCell
                        colSpan={3}
                        className={classes.tableCellSubHeaderRight}
                        style={{ width: '25%' }}
                      >
                        <Typography variant='body' className={classes.label}>Name</Typography>
                      </TableCell>
                      <TableCell
                        colSpan={3}
                        className={classes.tableCellSubHeaderRight}
                        style={{ width: '25%' }}
                      >
                        <Typography variant='body' className={classes.label}>
                          Z Number
                        </Typography>
                      </TableCell>
                      <TableCell
                        colSpan={3}
                        className={classes.tableCellSubHeaderRight}
                        style={{ width: '25%' }}
                      >
                        <Typography variant='body' className={classes.label}>
                          Status
                        </Typography>
                      </TableCell>
                      <TableCell
                        colSpan={3}
                        className={classes.tableCellSubHeader}
                        style={{ width: '25%' }}
                      >
                        <Typography variant='body' className={classes.label}>Date</Typography>
                      </TableCell>
                    </Row>
                    <Row>
                      <TableCell colSpan={3} className={classes.tableCellRight} style={{ width: '25%' }}>
                        {sme.user?.name}
                      </TableCell>
                      <TableCell colSpan={3} className={classes.tableCellRight} style={{ width: '25%' }}>
                        {sme.user?.z_number}
                      </TableCell>
                      <TableCell colSpan={3} className={classes.tableCellRight} style={{ width: '25%' }}>
                        {sme?.status
                          ? sme.status?.charAt(0).toUpperCase() +
                          sme.status?.slice(1)
                          : 'Pending'}
                      </TableCell>
                      <TableCell colSpan={3} className={classes.tableCell} style={{ width: '25%' }}>
                        {sme.date ? moment(sme.date).format('lll') : ''}
                      </TableCell>
                    </Row>
                </Body>
              </Table>
            </>
          )}
          {printRevHistory(revision_history, __v).length === 0 ? null : (
            <>
              <Typography variant="h3" className={classes.header}>
                Revision History
              </Typography>
              <RevisionHistory form2033={form2033} printMode={true} />
            </>
          )}
        </>
      )}
    </>
  );
}

export default PrintForm2033;
