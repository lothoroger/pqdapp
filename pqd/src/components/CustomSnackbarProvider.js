import React from 'react';
import { SnackbarProvider } from 'notistack';
import { Button } from './controls';
import { Grow } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes } from '@fortawesome/free-solid-svg-icons';

// add action to all snackbars
const notistackRef = React.createRef();

function onClickDismiss(key) {
  notistackRef.current.closeSnackbar(key);
}

export default function CustomSnackbarProvider(props) {
  const { children } = props;

  return (
    <SnackbarProvider
      ref={notistackRef}
      action={(key) => (
        <Button
          onClick={() => onClickDismiss(key)}
          variant='text'
        >
          <FontAwesomeIcon icon={faTimes} style={{ color: 'white' }} />
        </Button>
      )}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'center',
      }}
      maxSnack={3}
      TransitionComponent={Grow}
    >
      {children}
    </SnackbarProvider>
  );
}
