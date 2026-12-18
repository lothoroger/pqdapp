import PropTypes from 'prop-types';
import {
  Divider,
  Drawer,
  Hidden,
  Typography,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import pkg from '../../package.json';

import moment from 'moment';

import MainMenu from './MainMenu';
import logo from '../images/LANL-Logo-Ultramarine.svg';

const drawerWidth = 240;
const useStyles = makeStyles()((theme) => ({
  copyright: {
    padding: '1em',
    paddingBottom: '5px',
    textAlign: 'center',
  },
  drawer: {
    [theme.breakpoints.up('md')]: {
      width: drawerWidth,
      flexShrink: 0,
    },
  },
  drawerPaper: {
    backgroundColor: theme.palette.light,
    width: drawerWidth,
  },
  feedback: {
    color: theme.palette.secondary.dark,
    padding: theme.spacing(),
    textAlign: 'center',
    '& a': {
      textDecoration: 'none',
    }
  },
  grow: {
    flexGrow: 1,
  },
  logoContainer: {
    height: 64,
    paddingLeft: theme.spacing(3),
    paddingRight: theme.spacing(3),
    paddingTop: theme.spacing(2),
  },
  version: {
    textAlign: 'center',
    fontWeight: 'bold',
    paddingBottom: '2px'
  }
}));

function AppDrawer(props) {
  const { menuProps } = props;
  const { classes } = useStyles();
  const exHAcc = /acceptanceplan|\/exhibit-h/.test(window.location.href);
  const form2033 = /form2033/.test(window.location.href);
  const drawerContent = (
    <>
      <div className={classes.logoContainer}>
        <img src={logo} alt='lanl logo' className={classes.logo} />
      </div>
      <Divider />

      <MainMenu {...menuProps} />

      <div className={classes.grow}></div>
      <div className={classes.feedback}>
        {exHAcc && (<a href={'mailto:iqpa-pq@lanl.gov?subject=Exhibit H + Accept Plan Feedback'}>Feedback?</a>)}
        {form2033 && (<a href={'mailto:p1040@lanl.gov?subject=Form 2033 Feedback'}>Feedback?</a>)}
      </div>
      <Divider className={classes.divider} />
      <Typography variant='body2' className={classes.copyright}>
        © Triad National Security, LLC {moment().year()}
        </Typography>
        <Typography variant='body2'className={classes.version}>
          {pkg.version}
        </Typography>
    </>
  );

  return (
    <nav className={classes.drawer}>
      {/* The implementation can be swapped with js to avoid SEO duplication of links. */}
      <Hidden mdUp implementation="css">
        <Drawer
          variant="temporary"
          anchor='left'
          open={props.open}
          onClose={props.handleDrawerToggle}
          classes={{ paper: classes.drawerPaper }}
        >
          {drawerContent}
        </Drawer>
      </Hidden>
      <Hidden smDown implementation="css">
        <Drawer
          classes={{ paper: classes.drawerPaper }}
          variant="permanent"
          open
        >
          {drawerContent}
        </Drawer>
      </Hidden>
    </nav>
  );
}

AppDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  handleDrawerToggle: PropTypes.func.isRequired,
};

export default AppDrawer;
