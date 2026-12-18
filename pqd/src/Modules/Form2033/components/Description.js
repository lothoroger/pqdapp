import { Grid } from '@mui/material';
import { Select, TextField } from '../../../components/formik';
import { IS_F2033_EDITOR } from '../../../utils/helpers';
import { softwareState } from '../Form2033Form/constants';

const Description = ({ classes, locks, values }) => {
  return (
    <Grid className={classes.section}>
      <h3 className={classes.questionHeader}>Software Identification</h3>
      <Grid container spacing={2}>
        <Grid item xs={8}>
          <TextField
            disabled={locks.form}
            label="Software Name"
            name="software_name"
          />
        </Grid>
        <Grid item xs={4}>
          <TextField disabled={locks.form} label="Version" name="version" />
        </Grid>
      </Grid>
      <TextField
        disabled={locks.form}
        label="Brief Software Description"
        name="description"
      />
      <Select
        label="Software State"
        options={IS_F2033_EDITOR() ? softwareState : softwareState.slice(1)}
        value={values.software_state}
        name="software_state"
        disabled={locks.form}
      />
    </Grid>
  );
};

export default Description;
