import { useState } from 'react';
import {
  Button,
  Grid,
  Checkbox,
  FormGroup,
  FormControlLabel,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useSnackbars } from './hooks/useSnackbars';

const useStyles = makeStyles()((theme) => ({
  dangerButton: {
    backgroundColor: theme.palette.error.main,
    color: theme.palette.light,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    marginBottom: 0,
  },
}));

export default function JobLaunchRow({ apiCall, label, launchMsg }) {
  const [activate, setActivate] = useState(false);
  const { classes } = useStyles();
  const snackbars = useSnackbars();

  // Calls the supplied API function and notifies the user of the result
  async function onConfirm() {
    const { error } = await apiCall();

    if (error) {
      return snackbars.error(error.message);
    }

    setActivate(false);
    snackbars.success(launchMsg);
  }

  return (
    <Grid container alignItems='center' style={{ marginBottom: 16 }}>
      <Grid item style={{ width: 400 }}>
        <FormGroup>
          <FormControlLabel
            className={classes.checkboxLabel}
            control={<Checkbox checked={activate} onChange={() => setActivate(!activate)} />}
            label={label}
          />
        </FormGroup>
      </Grid>
      <Grid item>
        <Button
          className={classes.dangerButton}
          disabled={!activate}
          variant='contained'
          onClick={onConfirm}
        >
          Launch
        </Button>
      </Grid>
    </Grid>
  );
}
