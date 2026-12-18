import { useEffect, useState, useRef } from 'react';
import { makeStyles } from 'tss-react/mui';
import { AuthAPI } from 'lanl-weblogin-oauth2';
import {
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Tooltip,
} from '@mui/material';
import moment from 'moment';
import PageTitle from '../../../components/PageTitle';
import Table from '../../../components/Table';
import TableGrid from '../../../components/TableGrid';
import { LinkButton, Loader } from '../../../components/controls';
import { IS_TSME, IS_EXH_ADMIN } from '../../../utils/helpers';
import { Link } from 'react-router-dom/cjs/react-router-dom';
import { sortBy } from 'lodash';
import FAIcon from '../../../images/icons';
import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material';
import { faEnvelopeOpenText } from '@fortawesome/free-solid-svg-icons';
import { tsme } from '../ExhibitHForm/helpers';

const useStyles = makeStyles()((theme) => ({
  th: {
    cursor: 'pointer',
    '&:hover': {
      color: theme.palette.primary.main,
    },
  }
}));

function UserEntries(props) {
  const { exhibitHs, status, role, isOpen, setIsOpen } = props;
  const [userExhibitHs, setUserExhibitHs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [lastKey, setLastKey] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // eslint-disable-next-line no-undef
  const savedRows = useRef(localStorage.getItem(`rowsPerPageExH_${role}_${status}`) || 10);
  useEffect(() => {
    setRowsPerPage(savedRows.current);
  }, [savedRows]);

  const handleChangeRowsPerPage = (event) => {
    const newRowsPerPage = event.target.value;

    setRowsPerPage(newRowsPerPage);
    savedRows.current = newRowsPerPage;
    // store the selected rowsPerPage
    // eslint-disable-next-line no-undef
    localStorage.setItem(`rowsPerPageExH_${role}_${status}`, newRowsPerPage);
    setPage(0);
  };

  const { classes } = useStyles();
  const title = {
    admin: `All  ${status} Status ${AuthAPI.user.z_number}`,
    tsme: `My  ${status} Status ${AuthAPI.user.z_number}`,
  }[role] || 'Exhibit-H Entries';

  useEffect(() => {
    async function fetchExhibitH() {

      let pending, complete;
      if (status === 'Pending') {

        pending = exhibitHs.filter((entry) => entry.status === 'Pending');
        if (role === 'tsme') {
          pending = exhibitHs.filter(
            (entry) =>
              entry.status === 'Pending' &&
            parseInt(
              entry.tsme?.z_number
                ? entry.tsme?.z_number
                : entry.tsme?.user?.z_number
            ) === parseInt(AuthAPI.user.z_number)
          );
        }
        setUserExhibitHs(pending);
      }
      if (status === 'Approved') {

        complete = exhibitHs.filter((entry) => entry.status === 'Approved');
        if (role === 'tsme') {
          complete = exhibitHs.filter(
            (entry) =>
              entry.status === 'Approved' &&
            parseInt(
              entry.tsme?.user?.z_number
                ? entry.tsme?.user?.z_number
                : entry.tsme?.z_number
            ) === parseInt(AuthAPI.user.z_number)
          );
        }
        setUserExhibitHs(complete);
      }

      setLoading(false);

    }

    fetchExhibitH();
  }, []);

  function sortuserExhibitHs(key) {
    let sorteduserExhibitHs;
    // if the same column was selected twice, invert the sort direction
    if (key === lastKey) {
      sorteduserExhibitHs = [...userExhibitHs].reverse();
    } else {
      // sorts array in asc order
      sorteduserExhibitHs = sortBy(userExhibitHs, [key]);
    }

    setUserExhibitHs(sorteduserExhibitHs);
    setLastKey(key);
  }

  return (
    <>
      <PageTitle
        title={
          <>
            {title}
            <Tooltip placement='top' arrow title={isOpen ? `Collapse ${status}` : `Expand ${status}`}>
              <IconButton
                aria-label='expand row'
                size='small'
                onClick={() => setIsOpen(!isOpen)}
              >
                {isOpen
                  ? <KeyboardArrowDown />
                  : <KeyboardArrowUp />}
              </IconButton></Tooltip>
          </>}
        rightSide={(IS_TSME() || IS_EXH_ADMIN()) && status === 'Pending' &&
          <LinkButton color='primary' to='/app/exhibit-h/form'>
            <FAIcon icon='plus' left />
            Add New
          </LinkButton>
        }
      />
      {loading ? (
        <Loader />
      ) : isOpen ? (
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortuserExhibitHs('id')}
                >
                  <FAIcon icon='sort' left />EXH ID
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortuserExhibitHs('pqd_type')}
                >
                  <FAIcon icon='sort' left />PQD
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortuserExhibitHs('status')}
                >
                  <FAIcon icon='sort' left />Status
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortuserExhibitHs('procurement_id')}
                >
                  <FAIcon icon='sort' left />Procurement ID
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortuserExhibitHs('created')}
                >
                  <FAIcon icon='sort' left />Created On
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortuserExhibitHs('tsme.name')}
                >
                  <FAIcon icon='sort' left />Submitted By
                </TableCell>
                <TableCell colSpan={1}></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableGrid />
              {userExhibitHs.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((exhibitH) => (
                  <TableRow key={exhibitH.id}>
                    <TableCell colSpan={2} style={{ whiteSpace: 'nowrap' }}> <Link
                      to={{
                        pathname: `/app/exhibit-h/${exhibitH.id}`,
                      }}
                    >
                      {exhibitH.id} Rev {exhibitH.__v}
                    </Link></TableCell>
                    <TableCell colSpan={2}>{exhibitH.pqd_type}</TableCell>
                    <TableCell colSpan={2}>{exhibitH.status}</TableCell>
                    <TableCell colSpan={2}>{exhibitH.procurement_id}</TableCell>
                    <TableCell colSpan={2}>{moment(exhibitH.created).format('L')}</TableCell>
                    <TableCell colSpan={2}>
                      {tsme(exhibitH).name}
                    </TableCell>
                    <TableCell colSpan={2}>
                      <LinkButton
                        variant='text'
                        leftIcon='edit'
                        to={`/app/exhibit-h/form/${exhibitH.id}`}
                      >
                        Edit
                      </LinkButton>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            rowsPerPageOptions={[10, 20, 50]}
            count={userExhibitHs.length}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </>
      ) : null
      }
    </>
  );
}

export default UserEntries;
