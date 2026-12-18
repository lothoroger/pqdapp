import { makeStyles } from 'tss-react/mui';
import PropTypes from 'prop-types';

import { Button } from '../../../components/controls/';

const useStyles = makeStyles()((theme) => ({
  button: {
    marginTop: 0,
    marginBottom: 0,
    marginLeft: theme.spacing(1),
    marginRight: theme.spacing(1),
    textTransform: 'none',
  },
  buttonContainer: {
    marginBottom: theme.spacing(1),
    marginLeft: 'auto',
    marginRight: 'auto',
    width: 'fit-content',
  },
  cancel: {
    backgroundColor: theme.palette.error.main,
    color: theme.palette.light,
  },
  submit: {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.light,
  },
}));

function SubmitButtons(props) {
  const {
    editMode,
    locked,
    isSubmitting,
    onCancel,
    onSave,
    onSubmit,
    submitText
  } = props;
  const { classes, cx } = useStyles();
  return !locked && (
    <div className={classes.buttonContainer}>
        <Button
          className={classes.button}
          disabled={isSubmitting}
          leftIcon='save'
          onClick={onSave}
        >
          Save Only
        </Button>

        { editMode && (
           <Button
          className={cx(classes.button, classes.cancel)}
          disabled={isSubmitting}
          leftIcon='times'
          onClick={onCancel}
        >
          Cancel
        </Button>)
      }
      <Button
        className={cx(classes.button, classes.submit)}
        disabled={isSubmitting}
        rightIcon='arrow-right'
        onClick={onSubmit}
      >
        {submitText || 'Submit'}
      </Button>
    </div>
  );
}

SubmitButtons.propTypes = {
  editMode: PropTypes.bool.isRequired,
  locked: PropTypes.bool.isRequired,
  onSave: PropTypes.func,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func,
  isSubmitting: PropTypes.bool,
};

export default SubmitButtons;
