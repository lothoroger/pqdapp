import FormControl from '@mui/material/FormControl';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import FormHelperText from '@mui/material/FormHelperText';
import { makeStyles } from '@mui/styles';
import FormGroupLabel from './FormGroupLabel';

const useStyles = makeStyles((theme) => ({
  startAdornment: {
    borderRight: '1px solid rgb(206,212,218)',
    height: 'unset',
    paddingRight: theme.spacing(1.5),
    paddingTop: theme.spacing(0.25),
    paddingBottom: theme.spacing(0.25),
    marginRight: theme.spacing(1.5),
  },
  endAdornment: {
    borderLeft: '1px solid rgb(206,212,218)',
    height: 'unset',
    paddingLeft: theme.spacing(1.5),
    paddingTop: theme.spacing(0.25),
    paddingBottom: theme.spacing(0.25),
    marginLeft: theme.spacing(1.5),
  },
  input: {
    paddingTop: 10,
    paddingBottom: 9,
    '&::placeholder': {
      color: theme.palette.text.main,
    },
    '&:disabled': {
      color: theme.palette.text.main,
    }
  },
  root: (props) => ({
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
    ...props.root,
  }),
  notchedOutline: {
    borderColor: 'rgb(206,212,218)',
  }
}), { name: 'MuiOutlinedInput' });

function CustomOutlinedTextField(props) {
  const {
    disabled,
    endAdornment,
    hasError,
    helperText,
    id,
    inputProps,
    label,
    maxLength,
    startAdornment,
    styleOverrides,
    value,
    ...rest
  } = props;
  const classes = useStyles(styleOverrides);

  return (
    <FormControl
      disabled={disabled}
      error={hasError}
      fullWidth={true}
      variant='outlined'
    >
      <FormGroupLabel id={id} label={label} />
      <OutlinedInput
        classes={{
          root: classes.root,
          input: classes.input,
          notchedOutline: classes.notchedOutline,
        }}
        id={id}
        inputProps={{ maxLength, ...inputProps }}
        startAdornment={startAdornment && (
          <InputAdornment position='start' className={classes.startAdornment}>{startAdornment}</InputAdornment>
        )}
        endAdornment={endAdornment && (
          <InputAdornment position='end' className={classes.endAdornment}>{endAdornment}</InputAdornment>
        )}
        value={value}
        {...rest}
      />
      {helperText && <FormHelperText id={id}>{helperText}</FormHelperText>}
    </FormControl>
  );
}

export default CustomOutlinedTextField;
