import moment from 'moment';
import PropTypes from 'prop-types';
import { makeStyles } from 'tss-react/mui';
import { Button } from '../../../components/controls';

const pastTense = {
  Approve: 'Approved',
  Sign: 'Signed',
  Submit: 'Submitted',
};

const useStyles = makeStyles()((theme, { valid }) => ({
  button: {
    backgroundColor: valid
      ? theme.palette.success.main
      : theme.palette.success.light,
    color: theme.palette.light,
  },
  signatureText: {
    fontWeight: 400,
    marginTop: theme.spacing(2),
  },
}));

/**
 * Displays the buttons or the current status of a signature block
 * @param {[any]} props id, type, status, and date of the signature block
 */
function UserSignature(props) {
  const { buttonText = 'Sign', onClick, valid, values } = props;
  const { user, date, status } = values;
  const { classes } = useStyles(props, {
    props: props
  });

  // only display something if a user has been assigned
  if (user !== undefined) {
    // show buttons if no signature has been provided, otherwise display the
    // status and date of the signature
    if (status === 'assigned') {
      return (
        <Button
          className={classes.button}
          disabled={!valid}
          onClick={onClick}
          type='submit'
          value='approved'
          variant='contained'
         >
          {buttonText}
        </Button>
      );
    }

    if (status === 'approved') {
      return (
        <div className={classes.signatureText}>
          {pastTense[buttonText]}: {moment(date).format('MM/DD/YYYY')}
        </div>
      );
    }
  }

  return null;
}

UserSignature.propTypes = {
  date: PropTypes.string,
  onClick: PropTypes.func,
  status: PropTypes.string,
  user: PropTypes.object,
  valid: PropTypes.bool,
};

export default UserSignature;
