import PropTypes from 'prop-types';
import MuiFormGroup from '@mui/material/FormGroup';
import { makeStyles } from 'tss-react/mui';
import { connect, getIn } from 'formik';
import Checkbox from '../../../components/formik/Checkbox';
import RadioButton from '../../../components/formik/RadioButton';
import ErrorMessage from '../../../components/formik/ErrorMessage';
import FormGroup from '../../../components/forms/FormGroup';
import FormGroupLabel from '../../../components/forms/FormGroupLabel';
import { Typography } from '@mui/material';

const styles = makeStyles()((theme) => ({
  container: {
    '& label': {
      marginBottom: (props) => (props.inline ? 0 : theme.spacing()),
    },
    '& label:last-child': {
      marginBottom: 0,
    },
  },
  containerError: {
    border: '2px solid #dc3545',
    borderRadius: 4,
    width: 'fit-content',
  },
  error: {
    color: theme.palette.error.main,
  },
  groupLabel: {
    marginBottom: theme.spacing(),
  },
  input: {
    cursor: 'pointer',
    marginRight: theme.spacing(),
  },
}));

function CheckboxGroupF2033(props) {
  const {
    controlLabelProps,
    disabled,
    formik,
    id,
    inline = true,
    label,
    name,
    options,
    style,
    type,
    NA,
    checkboxHeader,
    styledCheckbox,
    locked,
  } = props;

  const hasError =
    !!getIn(formik.errors, name) && !!getIn(formik.touched, name);
  const { classes, cx } = styles({ inline, hasError });

  return (
    <FormGroup style={style}>
      <FormGroupLabel id={id} label={label} />
      <MuiFormGroup
        row={inline}
        className={cx(
          classes.container,
          hasError && classes.containerError,
          props.className
        )}
      >
        {options.map((option, i) => {
          if (type === 'radio') {
            return (
              <RadioButton
                key={i}
                controlLabelProps={controlLabelProps}
                disabled={disabled}
                inline={inline}
                groupName={name}
                option={option}
              />
            );
          }

          return option[0] === 'break' ? (
            <Typography>{checkboxHeader}</Typography>
          ) : (
            <Checkbox
              key={i}
              controlLabelProps={controlLabelProps}
              disabled={i + 1 === options.length ? NA : disabled}
              inline={inline}
              groupName={name}
              option={option}
              styledCheckbox={styledCheckbox}
              locked={locked}
            />
          );
        }, this)}
      </MuiFormGroup>
      <ErrorMessage name={name} />
    </FormGroup>
  );
}

CheckboxGroupF2033.propTypes = {
  controlLabelProps: PropTypes.object,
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

export default connect(CheckboxGroupF2033);
