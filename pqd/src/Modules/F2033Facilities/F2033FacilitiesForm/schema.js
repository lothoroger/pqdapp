import y from '../../../utils/yup';

const blankError = 'This field cannot be left blank';
export const FacilitiesSchema = y.object({
  label: y.string().required(blankError),
  status: y.string().required(blankError),
});
