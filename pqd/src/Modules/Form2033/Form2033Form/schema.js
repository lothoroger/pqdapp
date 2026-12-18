import y from '../../../utils/yup';

const blankError = 'This field cannot be left blank';
export const Form2033Schema = y.object({
  description: y.string().required(blankError),
  general_criteria: y.object().test(
    'at-least-one',
    'You must select at least one',
    (value) => Object.values(value).filter((v) => v).length > 0
  ),
  not_ltcc: y.object().when('ltcc', {
    is: false,
    then: y.object({
      building_tas: y.array().when(['sqa', 'software_criteria'], {
        is: (sqa, SC) => !SC.NA && !SC.RS1 && !SC.RS2 && sqa !== '',
        then: y
          .array()
          .min(1, 'You must select at least one')
          .required('Array is required'),
      }),
      fod: y.object().when(['sqa', 'software_criteria'], {
        is: (sqa, SC) => !SC.NA && !SC.RS1 && !SC.RS2 && sqa !== '',
        then: y
          .object()
          .test(
            'at-least-one',
            'You must select at least one',
            (value) => Object.values(value).filter((v) => v).length > 0
          ),
      }),
      sd_use: y.string().required(blankError),
      sd_where: y.string().required(blankError),
      sd_org: y.string().required(blankError),
      sqa: y.string().required(blankError),
      software_designation: y.string().required(blankError),
      esm_software_id: y.string().when('sqa', {
        is: (sqa) => sqa === 'STD_342',
        then: y.string().required(blankError),
      }),
      esm_management_level: y.string().when('sqa', {
        is: (sqa) => sqa === 'STD_342',
        then: y.string().required(blankError),
      }),
      esm_ssc_status: y.string().when('sqa', {
        is: (sqa) => sqa === 'STD_342',
        then: y.string().required(blankError),
      }),
      software_criteria: y.object().when(['sqa'], {
        is: (sqa) => sqa !== '',
        then: y
          .object()
          .test(
            'at-least-one',
            'You must select at least one',
            (value) => Object.values(value).filter((v) => v).length > 0
          ),
      }),
      software_risk: y.object().when(['software_criteria', 'sqa'], {
        is: (SC, sqa) =>
          !SC.NA && Object.values(SC).filter((v) => v).length > 0 && sqa !== '',
        then: y
          .object()
          .test(
            'at-least-one',
            'You must select at least one',
            (value) => Object.values(value).filter((v) => v).length > 0
          ),
      }),
    }),
  }),
  rlm: y.object({
    user: y.object().when(['$ltcc', '$rfp'], {
      is: (ltcc, rfp) => !ltcc && rfp !== 'Yes',
      then: y.object({
        name: y.string().required('You must assign a RLM'),
        z_number: y.string().required('You must assign a RLM'),
        group: y.string().required('You must assign a RLM'),
      }),
    }),
  }),
  software_name: y.string().required(blankError),
  softwareowner: y.object({
    user: y.object({
      name: y.string().required('You must assign a Software Owner'),
      z_number: y.string().required('You must assign a Software Owner'),
      group: y.string().required('You must assign a Software Owner'),
    })
  }),
  software_state: y.string().required(blankError),
  ulda: y.object()
    .when(
      ['isULDA', 'rfp'], {
        is: (isULDA, rfp) => isULDA && rfp !== 'Yes',
        then: y.object({
          user: y.object({
            name: y.string().required('You must assign a DA'),
            z_number: y.string().required('You must assign a DA'),
            group: y.string().required('You must assign a DA'),
          })
        }
        ),
      }),
  ulda_type: y
    .string()
    .when(
      ['isULDA', 'rfp'], {
        is: (isULDA, rfp) => isULDA && rfp !== 'Yes',
        then: y.string().required(blankError),
      }
    ),
  version: y.string().required(blankError),
});

export const RlmSchema = y.object({
  rlm: y.object({
    invalid_reason: y.string().when('valid_2033', {
      is: 'No',
      then: y.string().required(blankError),
    }),
    valid_2033: y.string().required(blankError),
  }),
});

export const SmeSchema = y.object({
  sme: y.object({
    invalid_reason: y.string().when('valid_2033', {
      is: 'No',
      then: y.string().required(blankError),
    }),
    valid_2033: y.string().required(blankError),
  }),
});

export const UldaSchema = y.object({
  ulda: y.object({
    invalid_reason: y.string().when('valid_2033', {
      is: 'No',
      then: y.string().required(blankError),
    }),
    valid_2033: y.string().required(blankError),
  }),
});
