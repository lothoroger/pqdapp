import PropTypes from 'prop-types';
import CssBaseline from '@mui/material/CssBaseline';
import { useState } from 'react';
import { makeStyles } from 'tss-react/mui';
import { AuthAPI } from 'lanl-weblogin-oauth2';

import AppBar from '../../components/AppBar';
import AppDrawer from '../../components/AppDrawer';
import EnvBanner from '../../components/EnvBanner';

// TODO jss-to-tss-react codemod: Unable to handle style definition reliably. ArrowFunctionExpression in CSS prop.
const useStyles = makeStyles()((theme) => ({
  root: {
    backgroundColor: theme.palette.common.white,
    display: 'flex',
    minHeight: '100vh',
  },
  content: {
    flexGrow: 1,
    marginLeft: 'auto',
    marginRight: 'auto',
    marginTop: '64px',
    maxWidth: ({ contentMaxWidth }) => contentMaxWidth || '992px',
    padding: theme.spacing(6),
    [theme.breakpoints.down('sm')]: {
      maxWidth: '100%',
      padding: theme.spacing(2),
    },
  },
}));

function PageLayout(props) {
  const {
    appBarProps,
    appDrawerProps,
    children,
    contentMaxWidth,
    menuProps,
    pageType,
  } = props;

  const { classes } = useStyles({ contentMaxWidth });
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  return (
    <>
      <CssBaseline />
      <EnvBanner />
      <div className={classes.root}>
      <AppBar
          handleNav={handleDrawerToggle}
          user={AuthAPI.user}
          {...appBarProps}
        />
        <AppDrawer
          handleDrawerToggle={handleDrawerToggle}
          menuProps={{
            ...menuProps,
            closeDrawer: () => setMobileOpen(false),
          }}
          open={mobileOpen}
          type={pageType}
          {...appDrawerProps}
        />
        <div className={classes.content}>
          {children}
        </div>
      </div>
    </>
  );
}

PageLayout.propTypes = {
  appBarProps: PropTypes.object,
  appDrawerProps: PropTypes.object,
  children: PropTypes.any,
  contentMaxWidth: PropTypes.number,
  pageType: PropTypes.string,
  menuProps: PropTypes.object,
};

export default PageLayout;
