import { TableRow, TableCell } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

/**
 * Divides a table into a grid of 12 with even spaced cells
 */
function TableGrid(props) {
  const { show } = props;

  const useStyles = makeStyles()({
    spacer: {
      border: show ? '1px solid black' : 0,
      padding: show ? '10px 0' : 0,
      textAlign: 'center',
      width: 'calc(100% / 12)',
    },
  });

  function CellSpacer(props2) {
    const { children } = props2;
    const { classes } = useStyles();

    return (
      <TableCell colSpan={1} className={classes.spacer}>
        {children}
      </TableCell>
    );
  };

  return (
    <TableRow>
      <CellSpacer>{show && '1'}</CellSpacer>
      <CellSpacer>{show && '2'}</CellSpacer>
      <CellSpacer>{show && '3'}</CellSpacer>
      <CellSpacer>{show && '4'}</CellSpacer>
      <CellSpacer>{show && '5'}</CellSpacer>
      <CellSpacer>{show && '6'}</CellSpacer>
      <CellSpacer>{show && '7'}</CellSpacer>
      <CellSpacer>{show && '8'}</CellSpacer>
      <CellSpacer>{show && '9'}</CellSpacer>
      <CellSpacer>{show && '10'}</CellSpacer>
      <CellSpacer>{show && '11'}</CellSpacer>
      <CellSpacer>{show && '12'}</CellSpacer>
    </TableRow>
  );
}

export default TableGrid;
