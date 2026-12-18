import PropTypes from 'prop-types';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { makeStyles } from 'tss-react/mui';

import { Button } from './controls';

const useStyles = makeStyles()((theme) => ({
  button: {
    marginLeft: theme.spacing(1),
    marginRight: theme.spacing(1),
  },
  cancelButton: {
    color: theme.palette.error.dark,
  },
}));

function AlertDialog(props) {
  const {
    acceptText = 'Okay',
    cancelText = 'Cancel',
    content,
    open,
    onAccept: handleAccept,
    onClose: handleClose,
    onCancel: handleCancel = handleClose,
    title,
  } = props;

  const { classes, cx } = useStyles();

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby='alert-dialog-title'
      aria-describedby='alert-dialog-description'
    >
      {title ? (
        <DialogTitle id='alert-dialog-title'>
          {title}
        </DialogTitle>
      ) : null}
      <DialogContent>
        <DialogContentText id='alert-dialog-description'>
          {content}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        {cancelText && (<Button
          className={cx(classes.button, classes.cancelButton)}
          onClick={handleCancel}
          variant='text'
        >
          {cancelText}
        </Button>
        )}
        {acceptText && (
          <Button
          className={classes.button}
          onClick={handleAccept}
          color='primary'
        >
          {acceptText}
        </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

AlertDialog.propTypes = {
  acceptText: PropTypes.any,
  cancelText: PropTypes.any,
  content: PropTypes.string.isRequired,
  onAccept: PropTypes.func.isRequired,
  onCancel: PropTypes.func,
  onClose: PropTypes.func.isRequired,
  open: PropTypes.bool,
  title: PropTypes.any,
};

export default AlertDialog;
