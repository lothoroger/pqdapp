import React from 'react';
import PropTypes from 'prop-types';
import { CssBaseline, useTheme } from '@mui/material';

import AppBarSlim from '../../components/AppBarSlim';
import { AuthAPI } from 'lanl-weblogin-oauth2';

function PageSlim(props) {
  const theme = useTheme();
  const stlyes = () => ({
    root: {
      backgroundColor: theme.palette.common.white,
      display: 'flex',
      minHeight: '100vh',
    },
    content: {
      flexGrow: 1,
      marginTop: '64px',
    },
  });
  const { children } = props;
  const classes = stlyes();
  return (
    <div style={classes.root}>
      <CssBaseline />
      <AppBarSlim user={AuthAPI.user} />
      <div style={classes.content}>
        {children}
      </div>
    </div>
  );
}

PageSlim.propTypes = {
  children: PropTypes.any,
};

export default PageSlim;
