import { useEffect, useState, useRef } from 'react';
import { makeStyles } from 'tss-react/mui';
import { AuthAPI } from 'lanl-weblogin-oauth2';
import {
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TablePagination,
} from '@mui/material';
import Table from '../../../components/Table';
import PageTitle from '../../../components/PageTitle';
import { LinkButton, Loader } from '../../../components/controls';
import { Link } from 'react-router-dom/cjs/react-router-dom';
import { sortBy } from 'lodash';
import FAIcon from '../../../images/icons';
import moment from 'moment';

import {
  IS_F2033_EDITOR,
  IS_F2033_ADMIN,
  IS_CURRENT_USER,
} from '../../../utils/helpers';
import { softwareGradeSummary } from '../Form2033Form/helpers';

const useStyles = makeStyles()((theme) => ({
  th: {
    cursor: 'pointer',
    '&:hover': {
      color: theme.palette.primary.main,
    },
  },
}));

function UserEntries(props) {
  const { records, status, software_state, role, title } = props;
  const [userRecords, setUserRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [lastKey, setLastKey] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // eslint-disable-next-line no-undef
  const savedRows = useRef(localStorage.getItem(`rowsPerPageF2033_${role}_${status}`) || 10);
  useEffect(() => {
    setRowsPerPage(+savedRows.current);
    document.title = 'PQD';
  }, [savedRows]);

  const handleChangeRowsPerPage = (event) => {
    const newRowsPerPage = event.target.value;

    setRowsPerPage(newRowsPerPage);
    savedRows.current = newRowsPerPage;

    // store the selected rowsPerPage
    // eslint-disable-next-line no-undef
    localStorage.setItem(`rowsPerPageF2033_${role}_${status}`, newRowsPerPage);
    setPage(0);
  };

  const { classes } = useStyles();
  const idSort = (data) => {
    const year = (id) => id.slice(6, 10);
    const numberID = (id) => id.slice(11);
    data.sort((a, b) => year(a.id) - year(b.id));
    data.sort((a, b) => numberID(a.id) - numberID(b.id));
  };

  useEffect(() => {
    function form2033DataSortByStatus() {
      let dataP, dataD;
      // Regular ALL in Pending records filter
      if (status === 'Pending') {
        dataP = records.filter(
          (record) => record.status === 'Pending' && record.status !== 'Deleted'
        );

        // mySoftware Software conidtion for My Software Records report for Pending
        if (role === 'mySoftware') {
          dataP = records.filter(
            (record) =>
              record.status === 'Pending' && record.status !== 'Deleted' &&
              (record.softwareowner?.user?.z_number === AuthAPI.user.z_number ||
              record.rlm?.user?.z_number === AuthAPI.user.z_number ||
              record.ulda?.user?.z_number === AuthAPI.user.z_number ||
              record.sme?.user?.z_number === AuthAPI.user.z_number
              )
          );
        }

        // Safety Software conidtion for Safety Records report for Pending
        if (role === 'safety') {
          dataP = records.filter(
            (record) =>
              record.status === 'Pending' &&
              (record.software_type === 'SSS' ||
                record.software_type === 'SHADS' ||
                record.software_type === 'SMACS' ||
                record.software_type === 'SS'
              )
          );
        }

        // Fac Eng Design filter conidtion for Fac Eng Design Records report for Pending
        if (role === 'Fac Eng Design') {
          dataP = records.filter(
            (record) => record.status === 'Pending' && record.status !== 'Deleted' && record.es_software?.engin_services);
        };

        idSort(dataP);
        setUserRecords(dataP);
      }

      // Regular ALL in Reviewing records filter
      if (/Reviewing/.test(status)) {
        dataD = records.filter((record) => /Reviewing/.test(record.status));

        // mySoftware Software filter conidtion for My Software Records report for Reviewing
        if (role === 'mySoftware') {
          dataD = records.filter(
            (record) =>
              /Reviewing/.test(record.status) &&
              /Reviewing/.test(record.status) !== 'Deleted' &&
              (record.softwareowner?.user?.z_number === AuthAPI.user.z_number ||
                record.rlm?.user?.z_number === AuthAPI.user.z_number ||
                record.ulda?.user?.z_number === AuthAPI.user.z_number ||
                record.sme?.user?.z_number === AuthAPI.user.z_number
              )
          );
        }

        // safety Software filter conidtion for ES Records report for Reviewing
        if (role === 'safety') {
          dataD = records.filter(
            (record) =>
              /Reviewing/.test(record.status) &&
              /Reviewing/.test(record.status) !== 'Deleted' &&
              (record.software_type === 'SSS' ||
                record.software_type === 'SHADS' ||
                record.software_type === 'SMACS' ||
                record.software_type === 'SS'
              )
          );
        }

        // Fac Eng Design filter conidtion for Fac Eng Design report for Reviewing
        if (role === 'Fac Eng Design') {
          dataD = records.filter(
            (record) => /Reviewing/.test(record.status) && /Reviewing/.test(record.status) !== 'Deleted' && record.es_software?.engin_services);
        };

        idSort(dataD);
        setUserRecords(dataD);
      }

      // Regular ALL in Pending records filter
      if (status === 'Completed') {
        dataD = records.filter(
          (record) =>
            record.status === 'Completed' && record.status !== 'Deleted'
        );

        // mySoftware Software filter conidtion for My Software Records report for Completed
        if (role === 'mySoftware') {
          dataD = records.filter(
            (record) =>
              record.status === 'Completed' &&
            (record.softwareowner?.user?.z_number === AuthAPI.user.z_number ||
              record.rlm?.user?.z_number === AuthAPI.user.z_number ||
              record.ulda?.user?.z_number === AuthAPI.user.z_number ||
              record.sme?.user?.z_number === AuthAPI.user.z_number
            )
          );
        }


        

        // Safety Software filter conidtion for Safety Records report for Completed
        if (role === 'safety') {
          dataD = records.filter(
            (record) =>
              record.status === 'Completed' &&
              record.status !== 'Deleted' &&
              (record.software_type === 'SSS' ||
                record.software_type === 'SHADS' ||
                record.software_type === 'SMACS' ||
                record.software_type === 'SS'
              )
          );
        }

        // EFac Eng Design filter conidtion for Fac Eng Design Records report for Completed
        if (role === 'Fac Eng Design') {
          dataD = records.filter(
            (record) => record.status === 'Completed' && record.es_software?.engin_services && record.status !== 'Deleted');
        };

        idSort(dataD);
        setUserRecords(dataD);
      }

      setLoading(false);
    }

    form2033DataSortByStatus();
  }, []);

  function sortUserRecords(key) {
    let sorteduserForm2033;
    // if the same column was selected twice, invert the sort direction
    if (key === lastKey) {
      sorteduserForm2033 = [...userRecords].reverse();
    } else if (key === 'id') {
      sorteduserForm2033 = [...userRecords].reverse();
    } else {
      // sorts array in asc order
      sorteduserForm2033 = sortBy(userRecords, [key]);
    }
    setUserRecords(sorteduserForm2033);
    setLastKey(key);
  }

  const AssignedToChecker = (record) => {
    const assignedList = [];
    if (record.softwareowner?.user?.z_number === AuthAPI.user.z_number) {
      assignedList.push('SO');
    }
    if (record.rlm?.user?.z_number === AuthAPI.user.z_number) {
      assignedList.push('SRLM');
    }
    if (record.ulda?.user?.z_number === AuthAPI.user.z_number) {
      assignedList.push('DA');
    }
    if (record.sme?.user?.z_number === AuthAPI.user.z_number) {
      assignedList.push('SME');
    }
    return assignedList.join(', ');
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <PageTitle title={title} subtitle={`(${records.length})`} />
          <Table>
            <TableHead>
              <TableRow>
                <TableCell
                  className={classes.th}
                  onClick={() => sortUserRecords('id')}
                  colSpan={3}
                >
                  <FAIcon icon="sort" left />
                  Form 2033 ID
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortUserRecords('status')}
                >
                  <FAIcon icon="sort" left />
                  Status
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortUserRecords('software_name')}
                >
                  <FAIcon icon="sort" left />
                  Software Name
                </TableCell>
                <TableCell
                  colSpan={1}
                  className={classes.th}
                  onClick={() => sortUserRecords('version')}
                >
                  <FAIcon icon="sort" left />
                  Version
                </TableCell>
                <TableCell
                  colSpan={1}
                  className={classes.th}
                  onClick={() => sortUserRecords('software_type')}
                >
                  <FAIcon icon="sort" left />
                  Software Grading
                </TableCell>
                <TableCell
                  className={classes.th}
                  colSpan={2}
                  onClick={() => sortUserRecords('softwareowner.user.name')}
                >
                  <FAIcon icon="sort" left />
                  {role === 'mySoftware' ? 'Assigned To' : 'Name'}
                </TableCell>
                <TableCell
                  className={classes.th}
                  colSpan={1}
                  onClick={() => sortUserRecords('updated')}
                >
                  <FAIcon icon="sort" left />
                  Review Date
                </TableCell>
                <TableCell className={classes.th}></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {userRecords.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((record) => {
                const {
                  id,
                  software_name,
                  softwareowner,
                  software_state,
                  status,
                  version,
                  updated,
                  rlm,
                  __v,
                } = record;
                return (
                  <TableRow key={id}>
                    <TableCell colSpan={3} style={{ whiteSpace: 'nowrap' }}>
                      {' '}
                      <Link
                        to={{
                          pathname: `/app/form2033/${id}`,
                        }}
                      >
                        {id} Rev {__v}
                      </Link>
                    </TableCell>
                    <TableCell
                      style={/RFP/.test(status) ? { color: 'red' } : null}
                      colSpan={2}
                    >
                      {/RFP/.test(status) ? status.slice(0, 3) : status}
                    </TableCell>
                    <TableCell colSpan={2}>{software_name}</TableCell>
                    <TableCell colSpan={1}>{version}</TableCell>
                    <TableCell colSpan={1}>
                      {softwareGradeSummary(record)}
                    </TableCell>
                    <TableCell colSpan={2}>
                      {role === 'mySoftware' ? AssignedToChecker(record) : softwareowner?.user?.name}
                    </TableCell>
                    <TableCell colSpan={1}>
                      {moment(updated).format('lll')}
                    </TableCell>
                    <TableCell>
                      {(IS_CURRENT_USER(softwareowner?.user?.z_number) ||
                        IS_F2033_ADMIN() ||
                        IS_F2033_EDITOR() ||
                        IS_CURRENT_USER(rlm?.user?.z_number)) && (
                        <LinkButton
                          variant="text"
                          leftIcon="edit"
                          to={`/app/form2033/record/${record.id}`}
                        >
                          Edit
                        </LinkButton>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            rowsPerPageOptions={[10, 20, 50]}
            count={userRecords.length}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </>
      )}
    </>
  );
}

export default UserEntries;
