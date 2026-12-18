import { useRef } from 'react';
import { useSnackbar } from 'notistack';

export function useSnackbars() {
  const { enqueueSnackbar } = useSnackbar();

  const error = (message) => enqueueSnackbar(message, { variant: 'error' });
  const success = (message) => enqueueSnackbar(message, { variant: 'success' });

  const snackbarRef = useRef({ error, success });

  return snackbarRef.current;
}
