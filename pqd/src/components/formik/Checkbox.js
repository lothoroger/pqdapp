import PropTypes from 'prop-types';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '../forms/CustomFormControlLabel';
import { useFormikContext, Field } from 'formik';
import { makeStyles } from 'tss-react/mui';

const styles = makeStyles({ name: 'MuiCheckbox' })((theme) => ({
  root: {
    alignSelf: 'flex-start',
    padding: 0,
    paddingLeft: theme.spacing(),
    paddingRight: theme.spacing(),
    '&.Mui-disabled': {
      color: theme.palette.disabledCheckbox,
    },
  },
  styledCheckbox: {
    alignSelf: 'flex-start',
    padding: 0,
    paddingLeft: theme.spacing(),
    paddingRight: theme.spacing(),
    '&.Mui-disabled': {
      backgroundColor: 'lightgrey',
      width: '18px',
      height: '18px',
      borderRadius: '2px',
      marginInline: '11px',
      marginTop: '3px',
    },
  },
}));

function CustomCheckbox(props) {
  const { controlLabelProps, disabled, groupName, option, styledCheckbox, locked } = props;
  const { classes } = styles(props, {
    props
  });
  // handle if the values are in an array, extract them,
  // otherwise just use the string option for both label and Fieldname
  let label, fieldName;
  if (Array.isArray(option)) {
    label = option[0];
    fieldName = `${groupName}.${option[1]}`;
  } else {
    label = option;
    fieldName = `${groupName}.${option}`;
  }

  const { setFieldValue } = useFormikContext();

  function handleChange(event, onChange) {
    setFieldValue(fieldName, event.target.checked);

    if (props.onChange) {
      props.onChange(event);
    }
  }
  return (
    <Field name={fieldName}>
      {({ field: { name, value, onChange } }) => (
        <FormControlLabel
          control={
            <Checkbox
              checked={value || false}
              classes={{ root: styledCheckbox && locked === false ? classes.styledCheckbox : classes.root }}
              disabled={disabled}
              onChange={(event) => handleChange(event, onChange)}
              name={name}
            />
          }
          label={label}
          {...controlLabelProps}
        />
      )}
    </Field>
  );
}

CustomCheckbox.propTypes = {
  groupName: PropTypes.string.isRequired,
  option: PropTypes.oneOfType([
    PropTypes.string.isRequired,
    PropTypes.arrayOf(PropTypes.any).isRequired,
  ]),
};

export default CustomCheckbox;
