import { useState } from 'react';
import {
  Button,
  Grid,
  Radio,
  FormGroup,
  FormControlLabel,
  RadioGroup,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useSnackbars } from './hooks/useSnackbars';

const useStyles = makeStyles()((theme) => ({
  dangerButton: {
    backgroundColor: theme.palette.error.main,
    color: theme.palette.light,
    fontWeight: 'bold'
  },
  checkboxLabel: {
    marginBottom: 0
  }
}));

export default function EnvOverrideRow() {
  const [env, setEnv] = useState('');
  const { classes } = useStyles();
  const snackbars = useSnackbars();
  const launchMsg = (
    <span style={{ textAlign: 'center' }}>
      Temporarily testing in {env}.
      <span style={{ fontWeight: 'bold' }}>
        <br />
        ***Note the code between environments might be different this is to test
        feature flags***
      </span>
    </span>
  );
  // Calls the supplied API function and notifies the user of the result
  async function onConfirm() {
    localStorage.setItem('envOverride', JSON.stringify(env));
    setEnv('');
    snackbars.success(launchMsg);
  }

  return (
    <Grid container alignItems='center' style={{ marginBottom: 16 }}>
      <Grid item style={{ width: 400 }}>
        <FormGroup>
          <RadioGroup>
            <FormControlLabel
              className={classes.checkboxLabel}
              control={<Radio />}
              label={'Test feature flag in Dev'}
              value={'development'}
              onChange={(evt) => setEnv(evt.target.value)}
            />
            <FormControlLabel
              className={classes.checkboxLabel}
              control={<Radio />}
              label={'Test feature flag in Beta'}
              value='beta'
              onChange={(evt) => setEnv(evt.target.value)}
            />
            <FormControlLabel
              className={classes.checkboxLabel}
              control={<Radio />}
              label={'Test feature flag in Prod'}
              value='production'
              onChange={(evt) => setEnv(evt.target.value)}
            />
          </RadioGroup>
        </FormGroup>
      </Grid>
      <Grid item>
        <Button
          className={classes.dangerButton}
          disabled={!env}
          variant='contained'
          onClick={onConfirm}
        >
          Change Env
        </Button>
      </Grid>
    </Grid>
  );
}
