import y from '../../../utils/yup';

const blankError = 'This field cannot be left blank';
export const ExhibitHclauseSchema = y.object({
  activated: y.string().required(blankError),
  qc: y.string().required(blankError),
  title: y.string().required(blankError),
  description: y.string().required(blankError),
});
