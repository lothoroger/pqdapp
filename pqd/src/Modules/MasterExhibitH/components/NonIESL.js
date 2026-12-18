import {
  RadioButtonGroup,
  TextArea,
  FieldRows,
} from '../../../components/formik';

import DocumentRow from './DocumentRow';
import ActivityRow from './ActivityRow';
import {
  blankActivity,
  blankDocument,
  masterExHQuestionFilter,
  masterMultiLevelQLExpection,
} from '../ExhibitHForm/helpers';
import { Typography } from '@mui/material';

function NonIESL({ disabled, name, value, parentValues, initialValues }) {
  return (
    <>
      {(parentValues.pqd_type === 'QL-1' ||
        masterMultiLevelQLExpection(parentValues, 'QL-1')) &&
        !masterMultiLevelQLExpection(parentValues, 'QL-3') && (
        <>
          <RadioButtonGroup
            disabled={
              disabled || parentValues.release || parentValues.masterExHId
            }
            label='Does the procurement include ML-1 or ML-2 items/services?'
            name={`${name}.ml`}
            options={['Yes', 'No']}
            value={value.ml}
          />
          {value.ml === 'Yes' && (
            <>
              {masterExHQuestionFilter(initialValues, `${name}.method_2`) && (
                <RadioButtonGroup
                  disabled={disabled}
                  label='Does the Technical Evaluation and Acceptance Plan (TEAP) use Method 2, Commercial Grade Survey to dedicate one or more Critical Characteristics?'
                  name={`${name}.method_2`}
                  style={{ marginTop: '16px' }}
                  options={['Yes', 'No']}
                  value={value.method_2}
                />
              )}
              {value.method_2 === 'Yes' && (
                <>
                  <Typography
                    style={{ marginBottom: '20px', fontWeight: 'bold' }}
                  >
                    Reference P841-1, Quality Procurements, Attachment B
                    requirements for completing Exhibit H when using Method 2,
                    Commercial Grade Survey
                  </Typography>
                  <FieldRows
                    addRowButtonText='Add Document'
                    allowRemoveFirst
                    blankRow={blankDocument}
                    component={DocumentRow}
                    disabled={disabled}
                    name={`${name}.document`}
                    removeRowButtonText='Remove Document'
                    values={value.document}
                  />
                  <TextArea
                    disabled={disabled}
                    label='Name(s) of subcontractor personnel who is authorized to sign the CGD Certificate of Conformance'
                    name={`${name}.subcon`}
                    value={value.subcon}
                  />
                  <TextArea
                    disabled={disabled}
                    label='Title/Position(s) of personnel authorized to sign CGD Certificate of Conformance'
                    name={`${name}.subcon_title`}
                    value={value.subcon_title}
                  />
                </>
              )}
              {masterExHQuestionFilter(initialValues, `${name}.method_3`) && (
                <RadioButtonGroup
                  disabled={disabled}
                  label='Does the Technical Evaluation and Acceptance Plan (TEAP) use Method 3, Commercial Grade Source Verification to dedicate one or more Critical Characteristics?'
                  name={`${name}.method_3`}
                  options={['Yes', 'No']}
                  value={value.method_3}
                />
              )}
              {value.method_3 === 'Yes' && (
                <FieldRows
                  addRowButtonText='Add Activity'
                  allowRemoveFirst
                  blankRow={blankActivity}
                  component={ActivityRow}
                  disabled={disabled}
                  name={`${name}.activity`}
                  removeRowButtonText='Remove Activity'
                  values={value.activity}
                />
              )}
            </>
          )}
          {value.ml === 'No' &&
            masterExHQuestionFilter(initialValues, `${name}.method_b`) && (
              <>
                <RadioButtonGroup
                  disabled={disabled}
                  label='Does the Item/Service Quality Verification Plan use Method B, Quality Source Verification to dedicate one or more Quality Characteristics?'
                  name={`${name}.method_b`}
                  options={['Yes', 'No']}
                  value={value.method_b}
                />

                {value.method_b === 'Yes' && (
                  <FieldRows
                    addRowButtonText='Add Activity'
                    allowRemoveFirst
                    blankRow={blankActivity}
                    component={ActivityRow}
                    disabled={disabled}
                    name={`${name}.activity`}
                    removeRowButtonText='Remove Activity'
                    values={value.activity}
                  />
                )}
              </>
          )}
        </>
      )}
      {/* In the event we have QL-1 & QL-2 and ML is 'Yes' show method B question */}
      {(parentValues.pqd_type === 'QL-2' ||
        (masterMultiLevelQLExpection(parentValues, 'QL-2') &&
        !masterMultiLevelQLExpection(parentValues, 'QL-3') &&
          value.ml === 'Yes')) &&
        !parentValues.supplier_options.Calibration &&
        masterExHQuestionFilter(initialValues, `${name}.method_b`) && (
          <>
            <RadioButtonGroup
              disabled={disabled}
              label='Does the Item/Service Quality Verification Plan use Method B, Quality Source Verification to dedicate one or more Quality Characteristics?'
              name={`${name}.method_b`}
              options={['Yes', 'No']}
              value={value.method_b}
            />
            {value.method_b === 'Yes' && (
              <FieldRows
                addRowButtonText='Add Activity'
                allowRemoveFirst
                blankRow={blankActivity}
                component={ActivityRow}
                disabled={disabled}
                name={`${name}.activity`}
                removeRowButtonText='Remove Activity'
                values={value.activity}
              />
            )}
          </>
      )}
    </>
  );
}

export default NonIESL;
