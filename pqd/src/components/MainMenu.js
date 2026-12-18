import List from '@mui/material/List';
import { AuthAPI } from 'lanl-weblogin-oauth2';
import MenuLink from './MenuLink';
import { Divider } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  newNcrButton: {
    fontSize: '1.6em',
    backgroundColor: theme.palette.secondary.main,
    color: theme.palette.light,
    margin: '0 auto 8px',
  },
  link: {
    color: theme.palette.text.main,
  },
}));

function MainMenu(props) {
  const { closeDrawer, submenu } = props;
  const { classes } = useStyles();

  return (
    <>
      <List>
        <MenuLink
          className={classes.link}
          icon="home"
          text="Home"
          to="/app/home"
        />
        {AuthAPI.hasRoles([
          AuthAPI.ROLES.exHRoles['ExhibitH & Accept Admin'],
          AuthAPI.ROLES.f2033Roles['F2033 Admin'],
          AuthAPI.ROLES.systemRoles['Super Admin'],
          AuthAPI.ROLES.systemRoles.developer,
        ]) && (
          <MenuLink
            className={classes.link}
            icon="lock"
            onClick={closeDrawer}
            text="Admin"
            to="/app/admin"
          />
        )}
        <MenuLink
          className={classes.link}
          icon="sign-out-alt"
          onClick={() => AuthAPI.logout()}
          to="/"
          text="Logout"
        />
      </List>
      <Divider />
      <List>{submenu}</List>
    </>
  );
}

export default MainMenu;
