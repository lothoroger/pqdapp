import { useState } from 'react';
import { Tooltip, IconButton } from '@mui/material';
import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material';
import sortBy from 'lodash.sortby';

import ClauseCheckboxGroup from './ClauseCheckboxGroup';
import { useClauses } from '../../ExhibitHClause/components/useClauses';
import { selectClauses, clauseHandler } from '../ExhibitHForm/helpers';

const ClausesDisplay = ({ savedClauses, values, initialValues }) => {
  const [isExpandedPart1, setIsExpandedPart1] = useState(false);
  const [isExpandedPart2, setIsExpandedPart2] = useState(false);
  const allClauses = useClauses();

  // get a list of clauses selected and assign the value to clauses
  const selectedClauses = selectClauses(allClauses, values);
  const clauses = clauseHandler(
    selectedClauses,
    savedClauses,
    initialValues,
    values
  );
  return (
    <>
      {clauses.length > 0 && (
        <>
          <div
            style={{
              display: 'flex',
              width: '100%',
              alignItems: 'center',
            }}
          >
            <h3 style={{ margin: '0px' }}>Applied Clauses Part 1</h3>
            <Tooltip
              placement="top"
              arrow
              title={
                isExpandedPart1
                  ? 'Collapse Exhibit H Part 1'
                  : 'Expand Exhibit H Part 1'
              }
            >
              <IconButton
                aria-label="expand row"
                size="small"
                onClick={() => setIsExpandedPart1(!isExpandedPart1)}
              >
                {isExpandedPart1 ? <KeyboardArrowDown /> : <KeyboardArrowUp />}
              </IconButton>
            </Tooltip>
          </div>
          {isExpandedPart1 ? (
            <ClauseCheckboxGroup
              clauseOptions={sortBy(
                clauses.filter((clause) => /QD/.test(clause.qc)),
                'qc'
              )}
            />
          ) : null}
          <div
            style={{
              display: 'flex',
              width: '100%',
              alignItems: 'center',
            }}
          >
            <h3 style={{ margin: '0px' }}>Applied Clauses Part 2</h3>
            <Tooltip
              placement="top"
              arrow
              title={
                isExpandedPart1
                  ? 'Collapse Exhibit H Part 2'
                  : 'Expand Exhibit H Part 2'
              }
            >
              <IconButton
                aria-label="expand row"
                size="small"
                onClick={() => setIsExpandedPart2(!isExpandedPart2)}
              >
                {isExpandedPart2 ? <KeyboardArrowDown /> : <KeyboardArrowUp />}
              </IconButton>
            </Tooltip>
          </div>
          {isExpandedPart2 ? (
            <ClauseCheckboxGroup
              clauseOptions={sortBy(
                clauses.filter((clause) => !/QD/.test(clause.qc)),
                'qc'
              )}
            />
          ) : null}
        </>
      )}
    </>
  );
};

export default ClausesDisplay;
