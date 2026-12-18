import PropTypes from 'prop-types';
import moment from 'moment';
import * as DatePickerMUI from '@mui/lab/DatePicker';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import { useTheme } from '@mui/material';
import { Field, getIn } from 'formik';

import ErrorMessage from './ErrorMessage';
import FormGroup from '../forms/FormGroup';
import FormGroupLabel from '../forms/FormGroupLabel';

function DatePicker(props) {
  const { name, label, style, ...rest } = props;
  const theme = useTheme();
  const useStyles = () => ({
    endAdornment: {
      borderLeft: '1px solid rgb(206,212,218)',
      height: 23,
      paddingLeft: 0,
      paddingRight: 0,
      paddingTop: theme.spacing(0.25),
      paddingBottom: theme.spacing(0.25),
      marginLeft: theme.spacing(1.5),
      marginRight: -theme.spacing(1.5),
    },
    button: {
      color: `${theme.palette.text.main} !important`,
    },
    input: {
      background: 'white',
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.secondary.main,
      },
      '&.Mui-error .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.error.main,
        borderWidth: 2,
      },
      '&.Mui-disabled': {
        color: theme.palette.text.main,
        background: theme.palette.disabled,
      },
    }
  });
  const classes = useStyles();

  return (
    <Field name={name} render={({
      field: { name, value = null, onBlur },
      form: { errors, touched, setFieldValue }
    }) => {
      // get error state
      const hasError = !!getIn(errors, name) && !!getIn(touched, name);

      return (
        <FormGroup style={style}>
          <FormGroupLabel label={label} />
          <LocalizationProvider utils={AdapterDateFns}>
            <DatePickerMUI
              autoOk
              disableToolbar
              error={hasError}
              format='MM/DD/YYYY'
              inputVariant='outlined'
              InputProps={{ className: classes.input }}
              InputAdornmentProps={{ className: classes.endAdornment }}
              KeyboardButtonProps={{ className: classes.button }}
              name={name}
              onChange={(date) => setFieldValue(name, date)}
              placeholder='mm/dd/yyyy'
              value={value}
              variant='inline'
              {...rest}
            />
          </LocalizationProvider>
          <ErrorMessage name={name} />
        </FormGroup>
      );
    }} />
  );
}

DatePicker.propTypes = {
  disabled: PropTypes.bool,
  error: PropTypes.string,
  name: PropTypes.string,
  label: PropTypes.string,
  maxDate: PropTypes.instanceOf(moment),
  onChange: PropTypes.func,
  onClick: PropTypes.func,
  style: PropTypes.object,
};

export default DatePicker;
