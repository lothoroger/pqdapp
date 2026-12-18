import React from 'react';
import PropTypes from 'prop-types';
import array from 'lodash/array';
import { Field, getIn } from 'formik';
import { withTheme } from '@mui/styles';

import ErrorMessage from './ErrorMessage';
import FormGroup from '../forms/FormGroup';
import CustomOutlinedTextField from '../forms/CustomOutlinedTextField';
import FAIcon from '../../images/icons';

/**
 * A text field with a counter that communicates to the user the amount of
 * remaining characters they can add to the field.
 *
 * @extends React.Component
 */
class TABuilding extends React.Component {
  /**
   * @param {[any]} props
   *  id - the id of the input field
   *  label - the text for the label of the field
   *  placeholder - the placeholder for the input field
   *  limit - the limit of characters on the field and the initial number displayed
   *  className - classes to apply to the input field
   */
  constructor(props) {
    super(props);

    this.state = {
      error: props.error || undefined,
      valid: true,
    };

    this.handleChange = this.handleChange.bind(this);
    this.validate = this.validate.bind(this);
  }

  colorMap(value) {
    const colors = [];
    const numbers = /[0-9]/;
    const { success, error } = this.props.theme.palette;

    let i = 0;
    if (value !== undefined) {
      while (i < value.length) {
        if (i === 2) {
          colors.push(value.charAt(i) === '-' ? success.main : error.main);
        } else {
          colors.push(value.charAt(i).match(numbers) ? success.main : error.main);
        }
        i += 1;
      }
    }

    // any characters yet to be typed will be black in the helper
    while (i < 7) {
      colors.push('');
      i += 1;
    }

    return colors;
  }

  handleChange(event, onChangeformik) {
    // when the input is displaying as invalid, then we want the message to go
    // away as soon as the input is valid
    if (!this.state.valid) {
      this.validate(event);
    }

    // call the formik onChange
    onChangeformik(event);
  }

  validate(event) {
    const { value } = event.target;
    const regex = /[0-9]{2}-[0-9]{4}/;

    // TODO: Validate against a list here, and have error messages for either
    // malformat or non-existent TA-Building
    const valid = value.match(regex);

    let error;
    if (!valid) {
      error = 'Format: xx-xxxx where x is 0-9';
    }

    this.setState({ error, valid: false });
  }

  /**
   * Render the input, label, and counter tags
   *
   * @return {[string]}
   *   The input sctructure with label, input, and counter container
        <div style={{color: '#dc3545'}}>{this.state.error}</div>
   */
  render() {
    const { className, disabled, name, label, style, theme } = this.props;

    return (
      <Field name={name}>
        {({
          field: { name, value, onChange },
          form: { errors, touched }
        }) => {
          const helperText = ['x', 'x', '-', 'x', 'x', 'x', 'x'];
          const colorMap = this.colorMap(value);
          const uColorMap = array.uniq(colorMap);

          let helper;
          if (uColorMap.length === 1 && uColorMap[0] === theme.palette.success.main) {
            helper = <FAIcon icon='check' color={theme.palette.success.main} />;
          } else {
            helper = helperText.map((char, i) => (
              <span key={i} style={{
                backgroundColor: colorMap[i],
                padding: '0 1px',
              }}>
                {char}
              </span>
            ));
          }

          // get error state
          const hasError = !!getIn(errors, name) && !!getIn(touched, name);

          return (
            <FormGroup style={style}>
              <CustomOutlinedTextField
                className={className}
                disabled={disabled}
                hasError={hasError}
                maxLength={7}
                label={label}
                name={name}
                onBlur={(event) => this.validate(event)}
                onChange={(event) => this.handleChange(event, onChange)}
                placeholder='xx-xxxx'
                value={value}
                endAdornment={helper}
              />
              <ErrorMessage name={name} />
            </FormGroup>
          );
        }}
      </Field>
    );
  }
}

TABuilding.propTypes = {
  className: PropTypes.string,
  disabled: PropTypes.bool,
  label: PropTypes.string,
  value: PropTypes.string,
};

export default withTheme(TABuilding);
