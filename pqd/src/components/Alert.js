import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  CheckCircle,
  Close,
  Error,
  Info,
  Warning
} from '@mui/icons-material';
import { Grid, IconButton, Paper } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

const variantIcon = {
  success: CheckCircle,
  warning: Warning,
  error: Error,
  info: Info,
};

// TODO jss-to-tss-react codemod: Unable to handle style definition reliably. Unsupported arrow function syntax.
// Arrow function has parameter type of Identifier instead of ObjectPattern (for example `(props) => ({...})` instead of `({color}) => ({...})`).
// TODO jss-to-tss-react codemod: Unable to handle style definition reliably. Unsupported arrow function syntax.
// Arrow function has parameter type of Identifier instead of ObjectPattern (for example `(props) => ({...})` instead of `({color}) => ({...})`).
const useStyles = makeStyles()((theme) => ({
  success: {
    backgroundColor: theme.palette.success.main,
    color: theme.palette.light,
  },
  error: {
    backgroundColor: theme.palette.error.dark,
    color: theme.palette.light,
  },
  info: {
    backgroundColor: theme.palette.info.main,
    color: theme.palette.light,
  },
  warning: {
    backgroundColor: theme.palette.warning.main,
    color: theme.palette.light,
  },
  close: {
    padding: theme.spacing(),
  },
  closeIcon: (props) => ({
    fontSize: props.size === 'sm' ? 'inherit' : '1.5rem',
    padding: 0,
  }),
  icon: (props) => ({
    fontSize: props.size === 'sm' ? '1.2rem' : '2.5rem',
  }),
  iconVariant: {
    opacity: 0.9,
    marginRight: theme.spacing(1),
  },
  message: {
    flexGrow: 1,
    '& a': {
      textDecoration: 'underline',
      color: 'inherit',
    },
  },
  content: {
    borderRadius: 4,
    flexWrap: 'nowrap',
    margin: 0,
    paddingLeft: theme.spacing(),
    paddingRight: theme.spacing(),
    paddingBottom: '10px',
    width: '100%',
  },
  root: {
    marginBottom: theme.spacing(2),
  },
}));

function Alert(props) {
  const {
    children,
    dismissable,
    message,
    variant,
    size,
    ...rest
  } = props;

  const [open, setOpen] = useState(true);
  const { classes, cx } = useStyles({ size });
  const Icon = variantIcon[variant];

  if (open) {
    return (
      <Paper className={classes.root} {...rest}>
        <Grid
          alignItems='center'
          className={cx(classes[variant], classes.content)}
          container
          justifyContent='center'
          spacing={2}
        >
          <Grid item>
            <Icon className={cx(classes.icon, classes.iconVariant)} />
          </Grid>
          <Grid item className={classes.message}>
            {message || children}
          </Grid>
          {dismissable &&
            <Grid item>
              <IconButton
                className={classes.closeIcon}
                key="close"
                aria-label="close"
                color="inherit"
                onClick={() => setOpen(false)}
              >
                <Close className={classes.icon} />
              </IconButton>
            </Grid>
          }
        </Grid>
      </Paper>
    );
  }

  return null;
}

Alert.propTypes = {
  dismissable: PropTypes.bool,
  message: PropTypes.string,
  variant: PropTypes.oneOf(['error', 'info', 'success', 'warning']).isRequired,
  size: PropTypes.oneOf(['sm', 'lg']),
};

export default Alert;
