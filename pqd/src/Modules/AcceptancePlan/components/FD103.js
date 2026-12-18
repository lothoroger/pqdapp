import { Typography } from '@mui/material';
import {
  FD103TierOneQuestions,
  FD103TierOneComments,
} from '../AcceptancePlanForm/constants';
import {
  TextArea
} from '../../../components/formik';
import AttributeTable from './AttributeTable';
function FD103({ disabled, name, value, parentValues }) {
  if (parentValues.fd === 'FD103') {
    value.fd103 = true;
  }
  return (
    <>
      <Typography>Identify Method(s) of Service Acceptance and Criteria</Typography>
      <AttributeTable
        questions={FD103TierOneQuestions}
        tier='one'
        name={name}
        value={value}
        disabled={disabled}
        comments={FD103TierOneComments}
        key='one'
      />
      <TextArea
        label='Other Comments:'
        disabled={disabled}
        name={`${name}.other_comments`}
        value={value.other_comments}
      />
    </>
  );
}

export default FD103;
