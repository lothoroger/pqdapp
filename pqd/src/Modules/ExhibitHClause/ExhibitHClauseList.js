import { useEffect, useState } from 'react';
import { makeStyles } from 'tss-react/mui';
import FAIcon from '../../images/icons';
import PageTitle from '../../components/PageTitle';
import { LinkButton, Loader } from '../../components/controls';
import ExhibitHAPIClause from './ExhibitHClauseAPI';
import { IS_EXH_ADMIN } from '../../utils/helpers';
import { sortBy } from 'lodash';
import { TableRow, TableBody, TableHead, TableCell } from '@mui/material';
import Table from '../../components/Table';
import ExhibitHPage from '../ExhibitH/components/ExhibitHPage';

const useStyles = makeStyles()((theme) => ({
  th: {
    cursor: 'pointer',
    '&:hover': {
      color: theme.palette.primary.main,
    },
  }
}));

function ExhibitHClauseList() {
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
    async function fetchExhibithClause() {
      const { data } = await ExhibitHAPIClause.getAll();
      setRecords(sortBy(data, 'qc'));
      setLoading(false);
    }
    fetchExhibithClause();
  }, []);

  return (
    <ExhibitHPage contentMaxWidth={2200}>
      <PageTitle
        title={
          <span style={{ color: '#3296DC', fontSize: '2rem' }}>
            <FAIcon icon="archive" /> Exhibit H Clauses
          </span>
        }
        rightSide={
          IS_EXH_ADMIN() && (
            <LinkButton color="primary" to="/app/exhibit-hqc/new">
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
                  onClick={() => sortRecords('qc')}
                >
                  <FAIcon icon='sort' left />QC
                </TableCell>
                <TableCell
                  className={classes.th}
                  onClick={() => sortRecords('title')}
                >
                  <FAIcon icon='sort' left />Title
                </TableCell>
                <TableCell
                  className={classes.th}
                  onClick={() => sortRecords('description')}
                >
                  <FAIcon icon='sort' left />Description
                </TableCell>
                <TableCell
                  className={classes.th}
                  onClick={() => sortRecords('activated')}
                >
                  <FAIcon icon='sort' left />Status
                </TableCell>
                {IS_EXH_ADMIN() && (
                  <TableCell className={classes.th}>
                  </TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((record) => {
                const {
                  id,
                  qc,
                  title,
                  description,
                  activated,
                } = record;

                return (
                  <TableRow key={id}>
                    <TableCell>{qc}</TableCell>
                    <TableCell>{title}</TableCell>
                    <TableCell>{<div style={{ whiteSpace: 'pre-line' }}>{description}</div>}</TableCell>
                    <TableCell>{activated}</TableCell>
                    {IS_EXH_ADMIN() && (
                      <TableCell>
                        <LinkButton
                          variant='text'
                          leftIcon='edit'
                          to={`/app/exhibit-hqc/form/${record.id}`}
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
    </ExhibitHPage>
  );
}

export default ExhibitHClauseList;
