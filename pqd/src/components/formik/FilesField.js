import Files from '../forms/Files2';
import ErrorMessage from './ErrorMessage';
import { Field, getIn } from 'formik';
import { FormGroup } from '../forms';

function FilesField(props) {
  const {
    classes,
    name,
    style,
    ...rest
  } = props;

  return (
    <Field name={name} >
      {({
        field: { name, value },
        form: { errors, touched, setFieldValue }
      }) => {
        // get error state
        const hasError = !!getIn(errors, name) && !!getIn(touched, name);

        return (
          <FormGroup>
            <Files
              hasError={hasError}
              name={name}
              value={value}
              onChange={(metaData, files) => {
                setFieldValue('uploads', files);
                setFieldValue(name, metaData);
              }}
              {...rest}
            />
            <ErrorMessage name={name} />
          </FormGroup>
        );
      }}
    </Field>
  );
}

export default FilesField;
