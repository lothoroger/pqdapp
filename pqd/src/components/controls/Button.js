import React from 'react';
import PropTypes from 'prop-types';
import Button from '@mui/material/Button';
import Hidden from '@mui/material/Hidden';
import { makeStyles } from 'tss-react/mui';
import FAIcon from '../../images/icons';

const useStyles = makeStyles()((theme) => ({
  button: {
    fontSize: '1em',
    margin: 0,
    padding: '.375rem .75rem',
    textTransform: 'none',
  },
  largeButton: {
    fontSize: '1.5em',
    margin: 0,
    padding: '0.375rem 0.75rem',
    textTransform: 'none',
  },
  leftIcon: {
    marginRight: '10px',
  },
  rightIcon: {
    marginLeft: '10px',
  }
}));

/**
 * A link that is styled to look like a button
 * @param {[type]} props
 */
const StyledButton = (props) => {
  const { classes, cx } = useStyles();
  const { allowIconOnly, className, children, leftIcon, rightIcon, size, ...rest } = props;

  const preIcon = props.leftIcon
    ? <FAIcon icon={props.leftIcon} className={classes.leftIcon} />
    : null;

  const postIcon = props.rightIcon
    ? <FAIcon icon={props.rightIcon} className={classes.rightIcon} />
    : null;

  return (
    <Button
      className={cx(size === 'large' ? classes.largeButton : classes.button, className)}
      variant='contained'
      {...rest}
    >
      {allowIconOnly ? (
        <React.Fragment>
          <Hidden smDown>
            {preIcon} {children} {postIcon}
          </Hidden>
          <Hidden mdUp>
            {/* these icons don't have the class association, ie no extra spacing */}
            {props.leftIcon ? <FAIcon icon={props.leftIcon} /> : null}
            {props.rightIcon ? <FAIcon icon={props.rightIcon} /> : null}
          </Hidden>
        </React.Fragment>
      ) : (
        <React.Fragment>
          {preIcon} {children} {postIcon}
        </React.Fragment>
      )}
    </Button>
  );
};

StyledButton.propTypes = {
  allowIconOnly: PropTypes.bool,
  children: PropTypes.any.isRequired,
  rightIcon: PropTypes.string,
  leftIcon: PropTypes.string,
  size: PropTypes.string,
};

export default StyledButton;
