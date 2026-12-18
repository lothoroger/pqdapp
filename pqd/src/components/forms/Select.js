import FormHelperText from '@mui/material/FormHelperText';
import CustomReactSelect from './CustomReactSelect';

function Select(props) {
  const { helperText, ...rest } = props;

  return (
    <>
      <CustomReactSelect {...rest} />
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </>
  );
}

export default Select;
