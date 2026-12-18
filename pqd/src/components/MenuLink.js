import { Link } from 'react-router-dom';
import {
  Button,
  Divider,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';

import FAIcon from '../images/icons';

const useStyles = makeStyles()({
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
  currentTab: {
    backgroundColor: 'lightGrey',
    fontWeight: 'bold',
    '&:hover': {
      backgroundColor: 'lightGrey',
    }
  },

});

/**
 * A Menu as a React Router link
 */
function MenuLink(props) {
  const {
    alt,
    className,
    href,
    icon,
    text,
    to,
    withDivider,
    ...rest
  } = props;

  const { classes } = useStyles();

  return (
    <>
      <ListItem
        button
        className={classes[className]}
        component={Link}
        dense
        to={to}
        href={href}
        alt={alt}
        {...rest}
      >
        {!isNaN(Number(icon))
          ? (
            <div className={classes.numberAsIcon}>
              {icon}
            </div>
            ) : (
            <ListItemIcon classes={{ root: classes.iconRoot }}>
              <FAIcon icon={icon} size='lg' />
            </ListItemIcon>
            )}
        <ListItemText primary={text} className={classes.text} />
      </ListItem>
      {withDivider &&
        <Divider className={classes.divider} />
      }
    </>
  );
}

export default MenuLink;
