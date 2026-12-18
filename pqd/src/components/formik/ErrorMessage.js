import PropTypes from 'prop-types';
import { makeStyles } from 'tss-react/mui';
import { ErrorMessage } from 'formik';

const useStyles = makeStyles()((theme) => ({
  text: {
    color: theme.palette.error.main,
  },
}));

function CustomErrorMessage(props) {
  const { message } = props;
  const { classes } = useStyles();

  if (message) {
    if (typeof message === 'object') {
      return (
        <div className={classes.text}>{message[Object.keys(message)[0]]}</div>
      );
    }

    return (
      <div className={classes.text}>{message}</div>
    );
  }

  return (
    <ErrorMessage {...props} >
      {(error) => {
        if (typeof error === 'object') {
          return Object.keys(error).map((key) => (
            <div key={key} className={classes.text} >
              {error[key]}
            </div>
          ));
        } else {
          return (
            <div className={classes.text}>{error}</div>
          );
        }
      }}
    </ErrorMessage>
  );
}

CustomErrorMessage.propTypes = {
  message: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.object,
  ]),
};

export default CustomErrorMessage;
