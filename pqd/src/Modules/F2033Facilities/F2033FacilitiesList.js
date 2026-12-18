import { useEffect, useState } from 'react';
import { makeStyles } from 'tss-react/mui';
import FAIcon from '../../images/icons';
import PageTitle from '../../components/PageTitle';
import { LinkButton, Loader } from '../../components/controls';
import F2033FacilitiesAPI from './F2033FacilitiesAPI';
import { IS_F2033_ADMIN } from '../../utils/helpers';
import { sortBy } from 'lodash';
import { TableRow, TableBody, TableHead, TableCell } from '@mui/material';
import { Link } from 'react-router-dom/cjs/react-router-dom';
import Table from '../../components/Table';
import Form2033Page from '../Form2033/components/Form2033Page';

const useStyles = makeStyles()((theme) => ({
  th: {
    cursor: 'pointer',
    '&:hover': {
      color: theme.palette.primary.main,
    },
  },
}));

function F2033FacilitiesList() {
  const [lastKey, setLastKey] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const { classes } = useStyles();

  function sortRecords(key) {
    let sortedRecords;
    // if the same column was selected twice, invert the sort direction
    if (key === lastKey) {
      sortedRecords = [...records].reverse();
    } else {
      // sorts array in asc order
      sortedRecords = sortBy(records, [key]);
    }

    setRecords(sortedRecords);
    setLastKey(key);
  }

  useEffect(() => {
    async function fetchFacilities() {
      const { data } = await F2033FacilitiesAPI.getAll();
      setRecords(sortBy(data, 'label'));
      document.title = 'PQD';
      setLoading(false);
    }
    fetchFacilities();
  }, []);

  return (
    <Form2033Page contentMaxWidth={2200}>
      <PageTitle
        title="Facilities"
        rightSide={
          IS_F2033_ADMIN() && (
            <LinkButton color="primary" to="/app/f2033/facilities/new">
              <FAIcon icon="plus" left />
              Add New
            </LinkButton>
          )
        }
      />
      {loading ? (
        <Loader />
      ) : (
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell
                  className={classes.th}
                  onClick={() => sortRecords('label')}
                  colSpan={10}
                >
                  <FAIcon icon="sort" left />
                  Title
                </TableCell>
                <TableCell
                  className={classes.th}
                  onClick={() => sortRecords('status')}
                  colSpan={1}
                >
                  <FAIcon icon="sort" left />
                  Status
                </TableCell>
                {IS_F2033_ADMIN() && (
                  <TableCell className={classes.th} colSpan={1}></TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((record) => {
                const { id, label, status } = record;
                return (
                  <TableRow key={id}>
                    <TableCell colSpan={10}>
                      <Link
                        to={{
                          pathname: `/app/f2033/facilities/record/${id}`,
                        }}
                      >
                        {label}
                      </Link>
                    </TableCell>
                    <TableCell colSpan={1}>{status}</TableCell>
                    {IS_F2033_ADMIN() && (
                      <TableCell colSpan={1}>
                        <LinkButton
                          variant="text"
                          leftIcon="edit"
                          to={`/app/f2033/facilities/record/${id}`}
                        >
                          Edit
                        </LinkButton>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </>
      )}
    </Form2033Page>
  );
}

export default F2033FacilitiesList;
