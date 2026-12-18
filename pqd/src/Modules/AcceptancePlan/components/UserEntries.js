import { useEffect, useState, useRef } from 'react';
import { makeStyles } from 'tss-react/mui';
import { AuthAPI } from 'lanl-weblogin-oauth2';
import { TableBody, TableCell, TableHead, TableRow, TablePagination } from '@mui/material';
import Table from '../../../components/Table';
import PageTitle from '../../../components/PageTitle';
import { LinkButton, Loader } from '../../../components/controls';
import { Link } from 'react-router-dom/cjs/react-router-dom';
import { sortBy } from 'lodash';
import FAIcon from '../../../images/icons';

const useStyles = makeStyles()((theme) => ({
  th: {
    cursor: 'pointer',
    '&:hover': {
      color: theme.palette.primary.main,
    },
  }
}));

function UserEntries(props) {
  const { records, status, role, title } = props;
  const [userRecords, setUserRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [lastKey, setLastKey] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const savedRows = useRef(
    // eslint-disable-next-line no-undef
    localStorage.getItem(`rowsPerPageAcc_${role}_${status}`) || 10
  );
  useEffect(() => {
    setRowsPerPage(savedRows.current);
  }, [savedRows]);

  const handleChangeRowsPerPage = (event) => {
    const newRowsPerPage = event.target.value;

    setRowsPerPage(newRowsPerPage);
    savedRows.current = newRowsPerPage;
    // store the selected rowsPerPage
    // eslint-disable-next-line no-undef
    localStorage.setItem(`rowsPerPageAcc_${role}_${status}`, newRowsPerPage);
    setPage(0);
  };
  const { classes } = useStyles();

  useEffect(() => {
    function acceptancePlansDataSortByStatus() {
      let pending, complete;
      if (status === 'Pending') {
        pending = records.filter((record) => record.status === 'Pending');
        if (role === 'user') {
          pending = records.filter(
            (record) =>
              record.status === 'Pending' &&
            parseInt(
              record.tsme?.z_number
                ? record.tsme?.z_number
                : record.tsme?.user?.z_number
            ) === parseInt(AuthAPI.user.z_number)
          );
        }
        setUserRecords(pending);
      }

      if (status === 'Approved') {
        complete = records.filter((record) => record.status === 'Approved');
        if (role === 'user') {
          complete = records.filter(
            (record) =>
              record.status === 'Approved' &&
            parseInt(
              record.tsme?.user?.z_number
                ? record.tsme?.user?.z_number
                : record.tsme?.z_number
            ) === parseInt(AuthAPI.user.z_number)
          );
        }
        setUserRecords(complete);
      }

      setLoading(false);
    }

    acceptancePlansDataSortByStatus();
  }, []);

  function sortUserRecords(key) {
    let sorteduserExhibitHs;
    // if the same column was selected twice, invert the sort direction
    if (key === lastKey) {
      sorteduserExhibitHs = [...userRecords].reverse();
    } else {
      // sorts array in asc order
      sorteduserExhibitHs = sortBy(userRecords, [key]);
    }

    setUserRecords(sorteduserExhibitHs);
    setLastKey(key);
  }

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
        <PageTitle title={title} subtitle={`(${records.length})`}/>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell
                  className={classes.th}
                  onClick={() => sortUserRecords('id')}
                  colSpan={3}
                >
                  <FAIcon icon='sort' left />
                  Exhibit-H ID
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortUserRecords('acc_id')}
                >
                  <FAIcon icon='sort' left />
                  Acceptance Plan ID
                </TableCell>
                <TableCell
                colspan={2}
                  className={classes.th}
                  onClick={() => sortUserRecords('status')}
                >
                  <FAIcon icon='sort' left />
                  Status
                </TableCell>
                <TableCell
                colspan={1}
                  className={classes.th}
                  onClick={() => sortUserRecords('fd')}
                >
                  <FAIcon icon='sort' left />
                  Form
                </TableCell>
                <TableCell
                colspan={1}
                  className={classes.th}
                  onClick={() => sortUserRecords('tsme.name')}
                >
                  <FAIcon icon='sort' left />
                  Submitted By
                </TableCell>
                <TableCell className={classes.th}></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {userRecords.map((record) => {
                const { id, acc_id, fd, status, tsme } =
                  record;
                return (
                  <TableRow key={id}>
                    <TableCell colspan={3}>
                      {' '}
                      <Link
                        to={{
                          pathname: `/app/acceptanceplan/form/${id}`,
                        }}
                      >
                        {id}
                      </Link>
                    </TableCell>
                    <TableCell colspan={2}>{acc_id}</TableCell>
                    <TableCell colspan={2}>{status}</TableCell>
                    <TableCell colspan={1}>{fd}</TableCell>
                    <TableCell colspan={1}>{tsme.name ? tsme.name : tsme.user?.name}</TableCell>
                    <TableCell>
                      <LinkButton
                        variant='text'
                        leftIcon='edit'
                        to={`/app/acceptanceplan/form/${id}`}
                      >
                        Edit
                      </LinkButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <TablePagination
            component='div'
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
