import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Field, getIn } from 'formik';
import { isEqual } from 'lodash';
import UserSelectField from '../forms/UserSelectField';
import ErrorMessage from './ErrorMessage';

import UserAPI from '../../api/UserAPI';

function UserSelectformik(props) {
  const {
    name,
    label,
    role,
    touchedName = name,
    ...rest
  } = props;

  const [options, setOptions] = useState([]);

  useEffect(() => {
    async function getOptions() {
      // retreive the list of NCRC's
      const { data, error } = await UserAPI.getAll(role);
      if (error) {
        // TODO: Display a real error to the user
        console.log('User list failed to load, please refresh the page');
        return;
      }

      const options = data.map(({
        z_number, name, group
      }) => {
        return {
          label: `${name} (${z_number}, ${group})`,
          value: { z_number, name, group },
        };
      });

      setOptions(options);
    }

    getOptions();
  }, [role]);

  return (
    <Field name={name}>
      {({ field, form: { touched, errors, setFieldValue } }) => {
        // get error state
        const error = getIn(errors, name);
        const hasError = !!error && !!getIn(touched, touchedName);
        const user = field.value;
        let selectedOption;

        // first load, no options available
        // 1. build the entry with value provided
        if (user?.z_number) {
          // shows a user with name only, the pills fill in the gap
          selectedOption = { label: `${user.name}`, value: user };
          options.push(selectedOption);
        }

        // 2. compare the selected option against the list to see if they are still in it
        let userExists = false;
        options.forEach((option, i) => {
          if (isEqual(option.value.z_number, field.value?.z_number)) {
            userExists = true;
          }
        });

        // 3. show the message if they are not.
        return (
          <>
            {user?.z_number && !userExists &&
              <div style={{ color: 'red', marginBottom: '1em' }}>
                This user is no longer active.
              </div>
            }
            <UserSelectField
              label={label}
              selectResult={(user) => setFieldValue(field.name, user)}
              onChange={(option) => setFieldValue(field.name, option.value)}
              name={field.name}
              options={options}
              value={selectedOption}
              user={user}
              error={hasError}
              isLoading={options.length === 0}
              {...rest}
            />
            {hasError ? <ErrorMessage message={error} /> : null}
          </>
        );
      }}
    </Field>
  );
}

UserSelectformik.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string.isRequired,
  touchedName: PropTypes.string,
};

export default UserSelectformik;
