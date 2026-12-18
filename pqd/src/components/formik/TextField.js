import { Field, getIn } from 'formik';
import ErrorMessage from './ErrorMessage';
import CustomOutlinedTextField from '../forms/CustomOutlinedTextField';
import FormGroup from '../forms/FormGroup';

function TextField(props) {
  const { label, name, style, ...rest } = props;

  return (
    <Field name={name}>
      {({ field, form: { errors, setFieldValue, touched } }) => {
        // get error state
        const hasError = !!getIn(errors, name) && !!getIn(touched, name);

        return (
          <FormGroup style={style}>
            <CustomOutlinedTextField
              onChange={(event) => setFieldValue(name, event.target.value)}
              hasError={hasError}
              label={label}
              name={name}
              value={field.value}
              {...rest}
            />
            <ErrorMessage name={name} />
          </FormGroup>
        );
      }}
    </Field>
  );
}

export default TextField;
