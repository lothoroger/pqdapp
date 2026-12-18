/* global localStorage */

import { useSnackbar } from 'notistack';
import { makeStyles } from 'tss-react/mui';
import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { sortBy } from 'lodash';
import { TableBody, TableCell, TableHead, TableRow, TablePagination, Typography } from '@mui/material';
import FAIcon from '../../images/icons';
import PageTitle from '../../components/PageTitle';
import Table from '../../components/Table';
import { LinkButton, Loader } from '../../components/controls';

import AcceptancePlanAPI from './AcceptancePlanAPI';
import Alert from '../../components/Alert';
import ExhibitHPage from '../ExhibitH/components/ExhibitHPage';
import { IS_EXH_ADMIN, IS_TSME } from '../../utils/helpers';
import { tsme } from '../ExhibitH/ExhibitHForm/helpers';

const useStyles = makeStyles()((theme) => ({
  th: {
    cursor: 'pointer',
    '&:hover': {
      color: theme.palette.primary.main,
    },
  },
}));

function AcceptanceplanList() {
  const { enqueueSnackbar } = useSnackbar();
  const [accPlans, setAccPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const savedRows = useRef(localStorage.getItem('rowsPerPageAcc') || 10);
  const [lastKey, setLastKey] = useState('');
  const { classes } = useStyles();
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  function sortAccPlans(key) {
    let sortedExhibits;
    // if the same column was selected twice, invert the sort direction
    if (key === lastKey) {
      sortedExhibits = [...accPlans].reverse();
    } else {
      // sorts array in asc order
      sortedExhibits = sortBy(accPlans, [key]);
    }

    setAccPlans(sortedExhibits);
    setLastKey(key);
  }

  useEffect(() => {
    setRowsPerPage(savedRows.current);
  }, [savedRows]);

  const handleChangeRowsPerPage = (event) => {
    const newRowsPerPage = event.target.value;

    setRowsPerPage(newRowsPerPage);
    savedRows.current = newRowsPerPage;
    // store the selected rowsPerPage
    localStorage.setItem('rowsPerPageAcc', newRowsPerPage);
    setPage(0);
  };

  useEffect(() => {
    async function fetchaccPlanH() {
      const { data, error } = await AcceptancePlanAPI.getAll();
      setAccPlans(sortBy(data, 'id'));
      setLoading(false);

      if (error) {
        return enqueueSnackbar(error, { variant: 'error' });
      }
    }

    fetchaccPlanH();
  }, [enqueueSnackbar]);

  return (
    <ExhibitHPage contentMaxWidth={2200}>
      <PageTitle title="Acceptance Plan List" />

      {loading && <Loader />}
      {(IS_EXH_ADMIN() || IS_TSME()) && (
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell
                  colSpan={3}
                  className={classes.th}
                  onClick={() => sortAccPlans('id')}
                >
                  <FAIcon icon="sort" left />
                  Exhibit-H ID
                </TableCell>
                <TableCell
                  colSpan={3}
                  className={classes.th}
                  onClick={() => sortAccPlans('acc_id')}
                >
                  <FAIcon icon="sort" left />
                  Acceptance Plan ID
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortAccPlans('status')}
                >
                  <FAIcon icon="sort" left />
                  Status
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortAccPlans('fd')}
                >
                  <FAIcon icon="sort" left />
                  Form
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortAccPlans('tsme.name')}
                >
                  <FAIcon icon="sort" left />
                  Submitted By
                </TableCell>
                <TableCell colSpan={2}></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {accPlans
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((accPlan, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={3}>
                      <Link
                        to={{
                          pathname: `/app/acceptanceplan/form/${accPlan.id}`,
                        }}
                      >
                        {accPlan.id}
                      </Link>
                    </TableCell>
                    <TableCell colSpan={3}>{accPlan.acc_id}</TableCell>
                    <TableCell colSpan={2}>{accPlan.status}</TableCell>
                    <TableCell colSpan={2}>{accPlan.fd}</TableCell>
                    <TableCell colSpan={2}>
                      {tsme(accPlan).name}
                    </TableCell>
                    <TableCell colSpan={2}>
                      <LinkButton
                        variant="text"
                        leftIcon="edit"
                        to={`/app/acceptanceplan/form/${accPlan.id}`}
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
            count={accPlans.length}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </>
      )}
    </ExhibitHPage>
  );
}

export default AcceptanceplanList;
