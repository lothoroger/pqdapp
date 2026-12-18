import React, { useState } from 'react';

import {
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Radio,
  useTheme
} from '@mui/material';

import FAIcon from '../../../images/icons';
import FormControlLabel from '../../../components/forms/CustomFormControlLabel';
import TextField from '../../../components/forms/CustomOutlinedTextField';
import { Button } from '../../../components/controls';

import config from '../../../api/config';

function ShareDialog(props) {
  const { handleClose, open = false, routeMatch } = props;
  const { params: { id: reportId }, url: path } = routeMatch;
  const theme = useTheme();
  const useStyles = () => ({
    content: {
      paddingTop: 0,
      paddingBottom: theme.spacing(2),
    },
    mBottom: {
      marginBottom: theme.spacing(),
    },
    success: {
      color: theme.palette.success.main,
      fontWeight: 'bold',
      padding: theme.spacing(),
      paddingBottom: 0,
    },
  });
  const classes = useStyles();

  const [view, setView] = useState('edit');
  const [success, setSuccess] = useState(false);

  // do the copy, show the message
  function copyToClipboard() {
    const copyLink = document.querySelector('#copy-link');
    console.log(copyLink);
    copyLink.select();
    document.execCommand('copy');
    copyLink.blur();
    setSuccess(true);
  }

  // assemble the url to copy
  let link = config.host.url + path;
  if (view === 'view') {
    link = `${config.host.url}/app/form2033/reports/view/${reportId}`;
  }

  return (
    <Dialog
      onClose={handleClose}
      open={open}
    >
      <DialogTitle>Link Sharing</DialogTitle>
      <DialogContent className={classes.content}>
        <div className={classes.mBottom}>
          <FormControlLabel
            control={
              <Radio
                checked={view === 'edit'}
                onChange={() => setView('edit')}
                name='view'
                value='edit'
              />
            }
            label='Builder View'
          />
          <FormControlLabel
            control={
              <Radio
                checked={view === 'view'}
                onChange={() => setView('view')}
                name='view'
                value='view'
              />
            }
            label='Results Only'
          />
        </div>
        <Grid container spacing={1} alignItems='center' wrap='nowrap'>
          <Grid item>
            <TextField
              className={classes.url}
              id='copy-link'
              value={link}
            />
          </Grid>
          <Grid item>
            <Button
              color='primary'
              onClick={copyToClipboard}
            >
              <FAIcon icon='copy' left /> Copy
            </Button>
          </Grid>
        </Grid>
        {success &&
          <div className={classes.success}>
            Link copied to the clipboard
          </div>
        }
      </DialogContent>
    </Dialog>
  );
}

export default ShareDialog;
