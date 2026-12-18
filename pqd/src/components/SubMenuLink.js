import { React, useState } from 'react';
import { makeStyles } from 'tss-react/mui';

import {
  Divider,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { Link } from 'react-router-dom';
import MenuLink from './MenuLink';
import FAIcon from '../images/icons';
/*
const useStyles = makeStyles({
  divider: {
    width: '90%',
    margin: '0 auto',
  },
  iconRoot: {
    minWidth: '36px',
    color: 'inherit',
  },
  numberAsIcon: {
    display: 'inline-flex',
    color: 'inherit', // 'rgba(0, 0, 0, 0.54)',
    flexShrink: 0,
    fontSize: '18px',
    fontWeight: 'bolder',
    minWidth: '36px',
    paddingLeft: '4px',
  },
});
*/

function SubMenuLink(props) {
  const { className, icon, text, to, withDivider, ...rest } = props;

  const { classes } = styles();

  const [subMenuVisible, setSubMenuVisible] = useState(false);

  const toggleSubMenu = () => {
    setSubMenuVisible(!subMenuVisible);
  };

  return (
    <>
    <ListItem
        button
        className={className}
        component={Link}
        dense
        to={to}
        {...rest}
      >
        {!isNaN(Number(icon))
          ? <div className={classes.numberAsIcon}>
              {icon}
            </div>
          : <ListItemIcon classes={{ root: classes.iconRoot }}>
              <FAIcon icon={icon} size='lg' />
            </ListItemIcon>
        }
        <ListItemText primary={text} onClick={toggleSubMenu} />
      </ListItem>
      {subMenuVisible && icon === 'award' && (
        <div style={styles.subMenu}>
          <div style={styles.subMenuItem}>
            <MenuLink
              className={classes.link}
              icon='list-alt'
              text='Entries'
              to='/app/entries/list'
              withDivider
            />
          </div>
          <div style={styles.subMenuItem}>
            <MenuLink
              className={classes.link}
              icon='archive'
              text='QRL Criteria'
              to='/app/criteria/list'
              withDivider
            />
          </div>
          <div style={styles.subMenuItem}>
            <MenuLink
              className={classes.link}
              icon='award'
              text='Exhibit H'
              to='/app/exhibit-h/list'
              withDivider
            />
          </div>
        </div>
      )}
      {subMenuVisible && icon === 'cog' && (
        <div style={styles.subMenu}>
          <div style={styles.subMenuItem}>Acceptance Plan List</div>
        </div>
      )}

       {withDivider && <Divider className={classes.divider}/> }
</>
  );
}

const styles = makeStyles()((theme) => ({
  divider: {
    width: '90%',
    margin: '0 auto',
  },
  iconRoot: {
    minWidth: '36px',
    color: 'inherit',
  },
  numberAsIcon: {
    display: 'inline-flex',
    color: 'inherit', // 'rgba(0, 0, 0, 0.54)',
    flexShrink: 0,
    fontSize: '18px',
    fontWeight: 'bolder',
    minWidth: '36px',
    paddingLeft: '4px'
  },
  menuContainer: {
    backgroundColor: theme.palette.secondary.main,
    color: '#fff',
    padding: '10px',
  },
  menuItem: {
    cursor: 'pointer',
    padding: '8px',
    borderBottom: '1px solid #555',
  },
  subMenu: {
    marginLeft: '15px',
  },
  subMenuItem: {
    cursor: 'pointer',
    padding: '8px',
    borderBottom: '1px solid #555',
    marginLeft: '15px'
  },
}));

export default SubMenuLink;
