import React from 'react';
import PropTypes from 'prop-types';

import ReactSelect from '../forms/Select';
import ErrorMessage from './ErrorMessage';
import FormGroup from '../forms/FormGroup';
import { Field, getIn } from 'formik';
import FormGroupLabel from '../forms/FormGroupLabel';

class Select extends React.Component {
  constructor(props) {
    super(props);

    this.blockUpdate = false;
    this.state = {
      options: [{ label: 'none', value: 'nada' }],
    };
  }

  componentDidMount() {
    this.formatOptions();
  }

  componentDidUpdate() {
    if (!this.blockUpdate) {
      this.formatOptions();
    }

    // open/close the lock
    this.blockUpdate = !this.blockUpdate;
  }

  formatOptions() {
    const { options } = this.props;

    // allow string only options and coerce them into label/value objects
    const formattedOptions = options.map((option) => {
      // strings just have the same value for label and value
      if (typeof option === 'string') {
        return { label: option, value: option };

        // Array tuples for consistency because we allow that for options in the checkboxes/radios
      } else if (Array.isArray(option)) {
        return { label: option[0], value: option[1] };
      }

      // assume object in correct format
      return option;
    });

    // this will flatten optionGroups into one unified list of options
    // NOTE: Each option, even separated by groups, must have a unique `value`
    //       in order for the select to show the correct selected option.
    let flatOptions = [];
    formattedOptions.forEach((option) => {
      if (option.options) {
        flatOptions = flatOptions.concat(option.options);
      } else {
        flatOptions.push(option);
      }
    });

    this.setState({
      options: formattedOptions,
      flatOptions,
    });
  }

  handleChange = (option, setFieldValue) => {
    const { name, onChange } = this.props;

    // update this field field's value
    this.setState({ selected: option });
    setFieldValue(name, option.value);

    // call the parent on change if there is one
    if (onChange) {
      onChange(option);
    }
  };

  render() {
    const { disabled, label, name, style, helperText } = this.props;
    const { flatOptions, options } = this.state;

    return (
      <Field name={name}>
        {({
          field: { name, value },
          form: { setFieldValue, touched, errors },
        }) => {
          const selectedOption = flatOptions?.filter((option) => option.value === value)[0];
          const hasError = !!getIn(errors, name) && !!getIn(touched, name);

          return (
            <FormGroup style={style}>
              <FormGroupLabel label={label} />
              <ReactSelect
                hasError={hasError}
                isDisabled={disabled}
                onChange={(option) => this.handleChange(option, setFieldValue)}
                options={options}
                value={selectedOption}
                helperText={helperText}
              />

              <ErrorMessage name={name} />
            </FormGroup>
          );
        }}
      </Field>
    );
  }
}

Select.propTypes = {
  disabled: PropTypes.bool,
  label: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.object,
  ]),
  name: PropTypes.string.isRequired,
  options: PropTypes.array,
};

export default Select;
