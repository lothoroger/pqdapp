import PropTypes from 'prop-types';
import isEmpty from 'lodash.isempty';
import { Paper, Table, TableBody } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

import TableGrid from './TableGrid';

const useStyles = makeStyles()((theme) => ({
  paper: {
    marginBottom: theme.spacing(2),
    overflowX: 'auto'
  },
  table: {
    border: '1px solid black',
    borderRadius: '4px',
    borderCollapse: 'separate',
    pageBreakInside: 'auto',
    '& tr': {
      pageBreakInside: 'avoid',
      pageBreakAfter: 'auto',
    },
    '& td': {
      borderColor: 'black',
      borderRight: '1px solid',
    },
    '& td:last-child': {
      borderRight: 0,
    },
    // no bottom border on bottom row cells
    '& tr:last-child td': {
      borderBottom: 0,
    },
    // top left cell round top left corner
    '& tr:first-child td:first-child': {
      borderTopLeftRadius: 4,
    },
    // top left cell round top left corner of cell header
    '& tr:first-child td:first-child div:first-child': {
      borderTopLeftRadius: 4,
    },
    // top right cell round top right corner
    '& tr:first-child td:last-child': {
      borderTopRightRadius: 4,
    },
    // top right cell round top right corner of cell header
    '& tr:first-child td:last-child div:first-child': {
      borderTopRightRadius: 4,
    },
    // bottom left cell round bottom left corner
    '& tr:last-child td:first-child': {
      borderBottomLeftRadius: 4,
    },
  },
}));

function PrintTable(props) {
  const { classes } = {
    ...useStyles(),
    ...props.classes
  };

  const [firstChild, ...rest] = props.children;

  return (
    <Paper className={classes.paper}>
      <Table className={classes.table}>
        <TableBody>
          {firstChild}
          {!isEmpty(rest) &&
            <>
              <TableGrid />
              {rest}
            </>
          }
        </TableBody>
      </Table>
    </Paper>
  );
}

PrintTable.propTypes = {
  classes: PropTypes.object,
  children: PropTypes.any,
};

export default PrintTable;
