import { RadioButtonGroup, TextArea } from '../../../components/formik';
import { masterExHQuestionFilter } from '../ExhibitHForm/helpers';

function Doe({ disabled, name, value, parentValues, initialValues }) {
  let qa_label =
    'Will subcontractor be required to implement QA program requirements from sources other than 10 CFR 830, Subpart A, 10 CFR 71 Subpart H, DOE O 414.1D, or NQA-1-2008/1a-2009?';
  let comment_label =
    'Specify the codes and/or standards and the applicable versions';

  if (parentValues.pqd_type === 'QL-3') {
    qa_label =
      'Will subcontractor be required to implement QA program requirements from sources other than DOE O 414.1D?';
    comment_label =
      'Specify codes and/or standards including version, or the source documents and version of the codes and/or standards';
  }

  return (
    <>
      {masterExHQuestionFilter(
        initialValues,
        `${name}.qa_require`,
      ) && (
        <RadioButtonGroup
          disabled={disabled}
          label={qa_label}
          name={`${name}.qa_require`}
          options={['Yes', 'No']}
          value={value.qa_require}
        />
      )}
      {value.qa_require === 'Yes' && (
        <TextArea
          disabled={disabled}
          label={comment_label}
          name={`${name}.doe_qc_02d_comments`}
          value={value.doe_qc_02d_comments}
        />
      )}
    </>
  );
}

export default Doe;
