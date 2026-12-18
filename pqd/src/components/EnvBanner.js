import { makeStyles } from 'tss-react/mui';

import config from '../api/config';

const hostName = config.host.name;
const env = config.env || hostName;

const useStyles = makeStyles()((theme) => ({
  banner: {
    padding: theme.spacing(),
    position: 'absolute',
    top: 58,
    right: 0,
    left: 240,
    textAlign: 'center'
  },
  env: {
    background: theme.palette.error.main,
    color: theme.palette.light
  },
  beta: {
    background: theme.palette.warning.main,
    color: theme.palette.light
  }
}));

function EnvBanner() {
  const { classes, cx } = useStyles();
  // eslint-disable-next-line no-undef
  const envOverride = JSON.parse(localStorage.getItem('envOverride'));
  if (env === 'production') {
    return null;
  }

  const localhostDevException = envOverride === 'development' && hostName === 'localhost';

  return (
    <>
      {envOverride && !localhostDevException && envOverride !== env ? (
        <div className={cx(classes.banner, classes.env)}>
          Testing {envOverride.toUpperCase()} in {env}
        </div>
      ) : (
        <>
          {env === 'beta' && (
            <div className={cx(classes.banner, classes.beta)}>
              {env.toUpperCase()} Environment! Don&apos;t do real work here!!
            </div>
          )}
        </>
      )}
    </>
  );
}

export default EnvBanner;
