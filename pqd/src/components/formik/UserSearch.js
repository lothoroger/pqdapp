import PropTypes from 'prop-types';
import { Field, getIn } from 'formik';

import UserSearchField from '../forms/UserSearchField';
import ErrorMessage from './ErrorMessage';
import FormGroup from '../forms/FormGroup';

function UserSearchformik(props) {
  const {
    name,
    label,
    touchedName = name,
    style,
    ...rest
  } = props;

  return (
    <Field name={name}>
      {({ field, form: { touched, errors, setFieldValue } }) => {
        // get error state
        const error = getIn(errors, name);
        const hasError = !!error && !!getIn(touched, touchedName);

        return (
          <FormGroup style={style}>
            <UserSearchField
              label={label}
              selectResult={(user) => setFieldValue(field.name, user)}
              onChange={(event) => setFieldValue(`${field.name}.name`, event.target.value)}
              name={field.name}
              user={field.value}
              error={hasError}
              {...rest}
            />
            {hasError && <ErrorMessage name={name} message={error} />}
          </FormGroup>
        );
      }}
    </Field>
  );
}

UserSearchformik.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string.isRequired,
  touchedName: PropTypes.string,
};

export default UserSearchformik;
