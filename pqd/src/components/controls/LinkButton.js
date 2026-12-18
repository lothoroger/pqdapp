import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import Button from './Button';

/**
 * Button that uses the Link component from react-router-dom
 * @param {[type]} props
 */
function LinkButton(props) {
  const { to, children, ...rest } = props;
  return (
    <Button
      {...rest}
      component={
        // I have no idea what this rule is asking for here
        // eslint-disable-next-line react/display-name
        React.forwardRef((props, ref) => (
          <Link
            innerRef={ref}
            to={to}
            {...props}
          />
        ))
      }
    >
      {children}
    </Button>
  );
};

LinkButton.propTypes = {
  to: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.object,
  ]).isRequired,
  children: PropTypes.any.isRequired,
};

export default LinkButton;
