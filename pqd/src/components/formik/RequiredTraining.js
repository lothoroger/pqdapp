import { Field } from 'formik';

import FormGroup from '../forms/FormGroup';
import TrainingCheck from '../forms/TrainingCheck';

function RequiredTrainingField(props) {
  const { name, label, ...rest } = props;

  return (
    <FormGroup>
      <Field name={name}>
        {({ field: { name, value }, form: { setFieldValue } }) => (
          <TrainingCheck
            onChange={(value) => setFieldValue(name, value)}
            value={value}
            {...rest}
          />
        )}
      </Field>
    </FormGroup>
  );
}

export default RequiredTrainingField;
