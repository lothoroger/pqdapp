import React from 'react';
import PropTypes from 'prop-types';
import { Grid, Paper, Typography } from '@mui/material';

import FAIcon from '../../../images/icons';
import { Button } from '../../../components/controls';
import { makeStyles } from 'tss-react/mui';

function ReportsToolbar({ onSave, onSaveAs, onShare, onSubmit, running, saving, values }) {
  const useStyles = makeStyles()((theme) => ({
    paper: {
      backgroundColor: theme.palette.dark,
      minHeight: '45px',
      marginBottom: theme.spacing(4),
      paddingLeft: theme.spacing(1),
      paddingRight: theme.spacing(1),
      [theme.breakpoints.up('md')]: {
        paddingLeft: theme.spacing(2),
        paddingRight: theme.spacing(2),
      }
    },
    container: {
      minHeight: '46px',
      [theme.breakpoints.up('md')]: {
        minHeight: '60px',
      }
    },
    grow: {
      flexGrow: 1,
    },
    item: {
      [theme.breakpoints.down('xs')]: {
        textAlign: 'center',
        width: '100%',
      },
    },
    ncrNumber: {
      color: theme.palette.light,
      paddingLeft: theme.spacing(1),
      [theme.breakpoints.down('xs')]: {
        textAlign: 'center',
        width: '100%',
      },
    },
    toolbar: {
      [theme.breakpoints.down('xs')]: {
        display: 'flex',
        justifyContent: 'space-around',
        width: '100%',
      },
    },
  }));
  const { classes } = useStyles();

  const disabled = saving || running;

  return (
    <Paper className={classes.paper}>
      <Grid container spacing={1} justifyContent='space-between' alignItems='center' className={classes.container}>
        <Grid item className={classes.item}>
          <Typography variant='h6' className={classes.ncrNumber}>
            Report Builder
        </Typography>
        </Grid>
        <Grid item className={classes.item}>
          <Grid container spacing={2} alignItems='center' className={classes.toolbar}>
            {values?.id &&
              <Grid item>
                <Button
                  disabled={disabled}
                  allowIconOnly
                  onClick={onSave}
                >
                  {saving
                    ? <FAIcon icon='circle-notch' left spin />
                    : <FAIcon icon='save' left />
                  }
                  Save
                </Button>
              </Grid>
            }
            <Grid item>
              <Button
                disabled={disabled}
                allowIconOnly
                leftIcon='save'
                onClick={onSaveAs}
              >
                Save As
              </Button>
            </Grid>
            {values?.id &&
              <Grid item>
                <Button
                  allowIconOnly
                  disabled={disabled}
                  leftIcon='share'
                  onClick={onShare}
                >
                  Share
                </Button>
              </Grid>
            }
            <Grid item>
              <Button
                disabled={disabled}
                color='secondary'
                onClick={onSubmit}
              >
                Preview Report
                {running
                  ? <FAIcon icon='circle-notch' right spin />
                  : <FAIcon icon='arrow-right' right />
                }
            </Button>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Paper>
  );
}

ReportsToolbar.propTypes = {
  ncrNumber: PropTypes.string,
  noEdit: PropTypes.bool,
  noPrint: PropTypes.bool,
  noEmail: PropTypes.bool,
  noAttachments: PropTypes.bool,
  unlock: PropTypes.func,
};

export default ReportsToolbar;
