import { makeStyles } from 'tss-react/mui';

import JobLaunchRow from './JobLaunchRow';
import config from '../api/config';
import JobsAPI from '../api/JobsAPI';
import EnvOverrideRow from './EnvOverrideRow';

const useStyles = makeStyles()((theme) => ({
  dangerZone: {
    border: '2px solid red',
    borderRadius: '4px',
    marginBottom: 32,
    padding: 16
  },
  title: {
    color: theme.palette.error.main,
    fontWeight: 'bold'
  }
}));

function DangerZone(props) {
  const { classes } = useStyles();
  const env = config.env || process.env.NODE_ENV;

  // only show in non-prod environments
  if (['development', 'beta'].includes(env)) {
    return (
      <div className={classes.dangerZone}>
        <h3 className={classes.title}>DANGER ZONE</h3>
        <JobLaunchRow
          label='Launch 14-day Email Notifications Job?'
          apiCall={JobsAPI.Day14Notifications}
          launchMsg='14-day job sucessfully launched, check your inbox.'
        />
        <EnvOverrideRow />
      </div>
    );
  }

  return null;
}

export default DangerZone;
