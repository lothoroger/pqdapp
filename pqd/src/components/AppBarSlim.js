import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'react-router-dom';
import {
  AppBar as MuiAppBar,
  Hidden,
  IconButton,
  Toolbar,
  Typography,
  useTheme,
} from '@mui/material';

import FAIcon from '../images/icons';
import logo from '../images/LANL-Logo-Ultramarine.svg';

function AppBarSlim(props) {
  const theme = useTheme();
  const styles = () => ({
    appBar: {
      backgroundColor: theme.palette.light,
      color: theme.palette.text.main,
    },
    grow: {
      flexGrow: 1
    },
    link: {
      color: theme.palette.white,
      '&:hover': {
        color: theme.palette.gray,
      }
    },
    logoContainer: {
      width: 240,
      height: 64,
      paddingLeft: theme.spacing(3),
      paddingRight: theme.spacing(3),
      paddingTop: theme.spacing(2),
    },
    profileContainer: {
      display: 'flex',
      alignItems: 'center',
      flexShrink: 0,
    },
    profileName: {
      paddingLeft: '8px',
      display: 'inline',
    },
    title: {
      color: theme.palette.primary.main,
      fontWeight: 'bold',
      flexShrink: 0,
    },
  });

  const { user } = props;
  const [mobileProfile, setMobileProfile] = useState(false);
  const classes = styles();

  const appTitle = 'Form 2033 Reporting';
  const appShortTitle = 'F2033';

  const profileButton = (
    <IconButton
      color="inherit"
      aria-label="Show User"
      onClick={() => setMobileProfile(!mobileProfile)}
      style={classes.appBarButton}
    >
      <FAIcon icon='user-circle' />
    </IconButton>
  );

  const profile = (
    <Typography variant="body2" color="inherit" noWrap style={classes.profileName}>
      {user.first_name} ({user.z_number})
    </Typography>
  );

  return (
    <MuiAppBar
      style={classes.appBar}
      position='fixed'
    >
      <Hidden xsDown>
        <Toolbar>
          <div style={classes.logoContainer}>
            <img src={logo} alt='lanl logo' style={classes.logo} />
          </div>
          <div style={classes.grow}></div>
          <div style={classes.title}>
            <Typography variant="h6" color="inherit" noWrap style={classes.title}>
              {appTitle}
            </Typography>
          </div>
          <div style={classes.grow}></div>
          <div style={classes.profileContainer}>
            <FAIcon icon='user-circle' size='lg' />
            {profile}
          </div>
        </Toolbar>
      </Hidden>
      <Hidden smUp>
        <Toolbar>
          <div style={classes.title}>
            <Typography variant="h6" color="inherit" noWrap style={classes.title}>
              {appShortTitle}
            </Typography>
          </div>
          <div style={classes.grow}></div>
          {profileButton}
          {mobileProfile && profile}
        </Toolbar>
      </Hidden>
    </MuiAppBar>
  );
};

AppBarSlim.propTypes = {
  user: PropTypes.shape({
    first_name: PropTypes.string,
    z_number: PropTypes.string,
  }),
};

export default withRouter(AppBarSlim);
