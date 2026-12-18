import PropTypes from 'prop-types';
import Grid from '@mui/material/Grid';
import { makeStyles } from 'tss-react/mui';

import Pill from './Pill';

const useStyles = makeStyles()((theme) => ({
  spacingTop: {
    marginTop: theme.spacing(0.5),
  },
}));

/**
 * Display the user z number and group if there is one
 * @param {[type]} props [description]
 */
function PillRow(props) {
  const { classes } = useStyles();

  return (
    <Grid container spacing={1} className={classes.spacingTop}>
      {props.values.map((pill) => (
        <Grid item key={pill.label}>
          <Pill withInput={props.withInputs} { ...pill } />
        </Grid>
      ))}
    </Grid>
  );
}

PillRow.propTypes = {
  values: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      label: PropTypes.string,
      value: PropTypes.string,
    })
  ),
};

export default PillRow;
