import React from 'react';
import PropTypes from 'prop-types';
import { Field, getIn } from 'formik';

import CustomOutlinedTextField from '../forms/CustomOutlinedTextField';
import FormGroup from '../forms/FormGroup';
import { ErrorMessage } from '.';

/**
 * A text field with a counter that communicates to the user the amount of
 * remaining characters they can add to the field.
 *
 * @extends React.Component
 */
class TextWithLimitCounter extends React.Component {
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

    // add a limit text to the placeholder
    this.placeholder = `${props.placeholder} (Limit: ${props.limit} characters)`;

    this.state = {
      limit: props.limit,
      limitColor: '#343a40',
    };

    this.handleChange = this.handleChange.bind(this);
  }

  /**
   * Updates the value of the field, the counter displayed, and the color of
   * the counter to give the user more feedback.
   *
   * @param  {[javascript event]} event
   *   The javascript even that triggered this function
   * @return {[undefined]}
   */
  handleChange(event, formikOnChange) {
    // get the remaining limit
    const limit = this.props.limit - event.target.value.length;

    // update the counter color
    let limitColor = '#343a40';
    if (limit < 20) {
      limitColor = '#ffc107';
      if (limit < 10) {
        limitColor = '#dc3545';
      }
    }

    // update the internal state
    this.setState({ limit, limitColor });

    // call the formik function to update form
    formikOnChange(event);
  }

  /**
   * Render the input, label, and counter tags
   *
   * @return {[string]}
   *   The input sctructure with label, input, and counter container
   */
  render() {
    const { id, label, name: fieldName, limit: maxLength, style, ...rest } = this.props;
    const { limit, limitColor } = this.state;

    const endAdornment = (
      <span style={{ color: limitColor }}>
        {limit}
      </span>
    );

    return (
      <Field name={fieldName}>
        {({
          field: { name, value, onChange },
          form: { errors, touched }
        }) => {
          const hasError = !!getIn(errors, name) && !!getIn(touched, name);
          return (
            <FormGroup style={style}>
              <CustomOutlinedTextField
                id={id}
                hasError={hasError}
                maxLength={maxLength}
                label={label}
                name={name}
                onChange={(event) => this.handleChange(event, onChange)}
                placeholder={this.placeholder}
                value={value}
                endAdornment={endAdornment}
                {...rest}
              />
              <ErrorMessage name={fieldName} />
            </FormGroup>
          );
        }}
      </Field>
    );
  }
}

TextWithLimitCounter.propTypes = {
  className: PropTypes.string,
  disabled: PropTypes.bool,
  error: PropTypes.string,
  id: PropTypes.string,
  label: PropTypes.string,
  limit: PropTypes.number,
  name: PropTypes.string,
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
  value: PropTypes.string,
};

export default TextWithLimitCounter;
