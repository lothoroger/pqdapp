import PropTypes from 'prop-types';
import CheckboxGroup from './CheckboxGroup';

/**
 * This component is for semantic purposes only
 */
const RadioButtonGroup = (props) => (
  <CheckboxGroup type='radio' {...props} />
);

RadioButtonGroup.propTypes = {
  className: PropTypes.string,
  disabled: PropTypes.bool,
  error: PropTypes.string,
  name: PropTypes.string.isRequired,
  id: PropTypes.string,
  label: PropTypes.any,
  onChange: PropTypes.func,
  options: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.arrayOf(PropTypes.any).isRequired,
    ])
  ),
};

export default RadioButtonGroup;
