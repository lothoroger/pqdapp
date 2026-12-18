import PropTypes from 'prop-types';
import Radio from '@mui/material/Radio';
import FormControlLabel from '../forms/CustomFormControlLabel';
import { Field } from 'formik';
import { makeStyles } from 'tss-react/mui';

const styles = makeStyles({ name: 'MuiRadio' })((theme) => ({
  root: {
    alignSelf: 'flex-start',
    padding: 0,
    paddingLeft: theme.spacing(),
    paddingRight: theme.spacing(),
    '&.Mui-disabled': {
      color: theme.palette.disabledCheckbox,
    },
  },
}));

function RadioButton(props) {
  const { controlLabelProps, disabled, groupName, option } = props;
  const { classes } = styles(props, {
    props: props
  });

  // handle if the values are in an array, extract them,
  // otherwise just use the string option for both label and Fieldname
  let label, fieldValue;
  if (Array.isArray(option)) {
    [label, fieldValue] = option;
  } else {
    label = fieldValue = option;
  }

  return (
    <Field name={groupName}>
      {({ field: { name, value, onChange, onBlur } }) => {
        return (
          <FormControlLabel
            control={
              <Radio
                checked={value === fieldValue}
                classes={{ root: classes.root }}
                disabled={disabled}
                onChange={onChange}
                name={name}
                value={fieldValue}
              />
            }
            label={typeof label === 'function' ? label() : label}
            {...controlLabelProps}
          />
        );
      }}
    </Field>
  );
}

RadioButton.propTypes = {
  groupName: PropTypes.string.isRequired,
  option: PropTypes.oneOfType([
    PropTypes.string.isRequired,
    PropTypes.arrayOf(PropTypes.any).isRequired,
  ]),
};

export default RadioButton;
