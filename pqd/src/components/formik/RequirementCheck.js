import PropTypes from 'prop-types';
import Grid from '@mui/material/Grid';
import { makeStyles } from 'tss-react/mui';
import { withTheme } from '@mui/styles';
import { Field } from 'formik';
import ErrorMessage from './ErrorMessage';
import FAIcon from '../../images/icons';

const useStyles = makeStyles()((theme) => ({
  formGroup: {
    marginBottom: theme.spacing(2),
  },
  message: {
    fontSize: '1.2em',
  }
}));

function RequirementCheck(props) {
  const { messages, getState, theme } = props;
  const { classes } = useStyles();
  const state = getState();

  // define state icons
  const iconMap = {
    loading: <FAIcon icon='circle-notch' spin size='lg' />,
    success: <FAIcon icon='check' color={theme.palette.success.main} size='2x' />,
    fail: <FAIcon icon='times' color={theme.palette.error.dark} size='2x' />,
    error: <FAIcon icon='info-circle' color={theme.palette.error.dark} size='2x' />,
  };

  // make sure what we got from the getState function is one of the valid states
  if (!Object.keys(iconMap).includes(state)) {
    throw new Error(`Failed return type: Invalid return value \`${state}\` received from getState()` +
      ' in component `RequirementCheck` expected one of [`loading`, `error`, `fail`, `success`]');
  }

  return (
    <Grid container spacing={2} alignItems='center'>
      <Grid item xs={1}>{iconMap[state]}</Grid>
      <Grid item xs={11} className={classes.message}>{messages[state]}</Grid>
    </Grid>
  );
}

function RequirementCheckField(props) {
  const { name, label, ...rest } = props;
  const { classes } = useStyles();

  return (
    <div className={classes.formGroup}>
      <Field name={name} component={RequirementCheck} {...rest} />
      <ErrorMessage name={name} />
    </div>
  );
}

RequirementCheckField.propTypes = {
  messages: PropTypes.shape({
    loading: PropTypes.string,
    success: PropTypes.string.isRequired,
    fail: PropTypes.string.isRequired,
    error: PropTypes.string,
  }),
  name: PropTypes.string.isRequired,
  getState: PropTypes.func.isRequired,
};

export default withTheme(RequirementCheckField);
