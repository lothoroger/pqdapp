import { useEffect, useState } from 'react';
import { useSnackbar } from 'notistack';
import ExhibitHAPIClause from '../ExhibitHClauseAPI';

/**
 * Get the clause list
 */
export function useClauses() {
  const { enqueueSnackbar } = useSnackbar();
  const [clauses, setClauses] = useState([]);

  useEffect(() => {
    async function getClauses() {
      const { data, error } = await ExhibitHAPIClause.getAll();

      if (error) {
        return enqueueSnackbar(error, { variant: 'error' });
      }

      setClauses(data.filter((clause) => clause.activated === 'Active'));
    }
    getClauses();
  }, [enqueueSnackbar, setClauses]);

  return clauses;
}
