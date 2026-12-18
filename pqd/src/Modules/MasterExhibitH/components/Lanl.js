import {
  CheckboxGroup,
  RadioButtonGroup,
  TextArea,
} from '../../../components/formik';
import { cgdOptions, supplier_manu } from '../ExhibitHForm/constants';
import { masterExHQuestionFilter, masterMultiLevelQLExpection } from '../ExhibitHForm/helpers';
import { Tooltip } from '@mui/material';
import toolTipIcon from '../../../images/tooltip_icon.png';

function Lanl({ disabled, value, parentValues, name, initialValues }) {
  if (parentValues.supplier_options.Physical) {
    // We no longer have questions for these two proc_software & proc_items
    // but we use them for clause applications
    value.proc_software = 'Yes';
    value.proc_items = 'Yes';
  } else {
    value.proc_software = 'No';
    value.proc_items = 'No';
  }
  if (parentValues.supplier_options.Software) {
    value.software = 'Yes';
  } else {
    value.software = 'No';
  }
  // These two if statments handle the comments when switching levels between QL-1 & QL-2
  if (parentValues.pqd_type === 'QL-1') {
    value.lanl_qc_19_comments = '';
  }
  if (parentValues.pqd_type === 'QL-2') {
    value.lanl_qc_22_comments = '';
  }

  return (
    <>
      {(parentValues.pqd_type === 'QL-1' || masterMultiLevelQLExpection(parentValues, 'QL-1')) && (
        <>
          <TextArea
            disabled={disabled}
            label='Specify record retention period (standard is 3 years)'
            name={`${name}.lanl_qc_22_comments`}
            value={value.lanl_qc_22_comments}
          />
          <RadioButtonGroup
            disabled={disabled || parentValues.release || parentValues.masterExHId}
            label='Will the subcontractor perform Third-Party Dedication activities, in accordance with P841-1 (Supplier must be identified as a Third-Party Dedicator on the IESL)?'
            name={`${name}.eval_ded`}
            options={['Yes', 'No']}
            value={value.eval_ded}
          />
          {value.eval_ded === 'Yes' && (
            <CheckboxGroup
              disabled={disabled || parentValues.release || parentValues.masterExHId}
              inline={false}
              control='checkbox'
              label='Select the activities subcontractor will perform as part of the Commercial Grade Dedication:'
              name={`${name}.cgd_options`}
              display='block'
              options={cgdOptions}
              value={value.cgd_options}
            />
          )}
          {parentValues.supplier_options.Services &&
            !parentValues.supplier_options.Physical &&
            !parentValues.supplier_options.Software &&
            value.eval_ded === 'No' &&
            masterExHQuestionFilter(
              initialValues,
              `${name}.supplier_services`,
            ) && (
              <RadioButtonGroup
                disabled={disabled}
                label='Will subcontractor only provide services?'
                name={`${name}.supplier_services`}
                options={['Yes', 'No']}
                value={value.supplier_services}
              />
            )}
          {(parentValues.supplier_options.Physical ||
            parentValues.supplier_options.Software) &&
            value.eval_ded === 'No' && (
              <RadioButtonGroup
                disabled={disabled || parentValues.release || parentValues.masterExHId}
                inline={false}
                label='Select one (Supplier types are described in P841-1 and assigned on the IESL)'
                name={`${name}.supplier_manu`}
                options={supplier_manu}
                value={value.supplier_manu}
              />
            )}
          {(((value.supplier_manu === 'LANL' ||
            value.supplier_manu === 'Only' ||
            value.supplier_services === 'Yes') &&
            value.eval_ded === 'No') ||
            value.cgd_options?.Dedication) &&
            masterExHQuestionFilter(
              initialValues,
              `${name}.subcon_cgd`,
            ) && (
              <RadioButtonGroup
                disabled={disabled}
                label='Will subcontractor be required to provide Commercial Grade Dedication plan(s) prior to performing any Dedication work?'
                name={`${name}.subcon_cgd`}
                options={['Yes', 'No']}
                value={value.subcon_cgd}
              />
            )}
          {(value.supplier_manu === 'Designs' ||
            value.supplier_manu === 'LANL' ||
            value.supplier_manu === 'Only') &&
            value.eval_ded === 'No' && (
              <>
                {parentValues.supplier_options.Physical && (
                  <>
                    {(value.supplier_manu === 'LANL' ||
                      value.supplier_manu === 'Only') && (
                        <TextArea
                          disabled={disabled}
                          label={
                            <>
                              Specify or reference the item(s) classification(s)
                              and any specific storage, handling, or shipping
                              requirements when design is provided by CONTRACTOR.
                              <Tooltip
                                interactive={true}
                                title={
                                  <>
                                    Item classifications (e.g., level A, B, C, or
                                    D) and specific storage, handling, or shipping
                                    requirements are determined in accordance with
                                    P330-11. This box can be left blank or marked
                                    “N/A” if item designs are provided by the item
                                    manufacturer.
                                  </>
                                }
                                arrow
                                position='top'
                              >
                                <img
                                  src={toolTipIcon}
                                  width={'20px'}
                                  height={'20px'}
                                />
                              </Tooltip>
                            </>
                          }
                          name={`${name}.lanl_qc_17_comments`}
                          value={value.lanl_qc_17_comments}
                        />
                      )}
                    {masterExHQuestionFilter(
                      initialValues,
                      `${name}.type_b`,
                    ) && (
                        <RadioButtonGroup
                          disabled={disabled}
                          label='Will the subcontractor manufacture Type B containers that are required to meet 10 CFR 71.H?'
                          name={`${name}.type_b`}
                          options={['Yes', 'No']}
                          value={value.type_b}
                        />
                      )}
                    {value.supplier_manu === 'Designs' &&
                      masterExHQuestionFilter(
                        initialValues,
                        `${name}.ship_storage`,
                      ) && (
                        <>
                          <RadioButtonGroup
                            disabled={disabled}
                            label='Do you want to specify shipping, handling, or storage requirements?'
                            name={`${name}.ship_storage`}
                            options={['Yes', 'No']}
                            value={value.ship_storage}
                          />
                          {value.ship_storage === 'Yes' && (
                            <TextArea
                              disabled={disabled}
                              label={
                                <>
                                  Specify or reference applicable item
                                  classifications and/or specific storage,
                                  handling, and shipping requirements
                                  <Tooltip
                                    interactive={true}
                                    title={
                                      <>
                                        Item classifications (e.g., level A, B,
                                        C, or D) and specific storage, handling,
                                        or shipping requirements are determined
                                        in accordance with P330-11.
                                      </>
                                    }
                                    arrow
                                    position='top'
                                  >
                                    <img
                                      src={toolTipIcon}
                                      width={'20px'}
                                      height={'20px'}
                                    />
                                  </Tooltip>
                                </>
                              }
                              name={`${name}.lanl_qc_17_comments`}
                              value={value.lanl_qc_17_comments}
                            />
                          )}
                        </>
                      )}
                  </>
                )}
                {masterExHQuestionFilter(
                  initialValues,
                  `${name}.qa_require`,
                ) && (
                    <RadioButtonGroup
                      disabled={disabled}
                      label='Will subcontractor be required to implement QA program requirements from sources other than 10 CFR 830, Subpart A, 10 CFR 71, Subpart H, DOE O 414.1D, or NQA-1-2008/1a-2009?'
                      name={`${name}.qa_require`}
                      options={['Yes', 'No']}
                      value={value.qa_require}
                    />
                  )}
                {value.qa_require === 'Yes' && (
                  <TextArea
                    disabled={disabled}
                    label='Specify codes and/or standards and the applicable versions'
                    name={`${name}.lanl_qc_02d_comments`}
                    value={value.lanl_qc_02d_comments}
                  />
                )}
              </>
            )}
          {parentValues.supplier_options.Services &&
            value.eval_ded === 'No' &&
            masterExHQuestionFilter(
              initialValues,
              `${name}.proc_engin`,
            ) && (
              <RadioButtonGroup
                disabled={disabled}
                label='Does the procurement include engineering/design services?'
                name={`${name}.proc_engin`}
                options={['Yes', 'No']}
                value={value.proc_engin}
              />
            )}
        </>
      )}
      {(parentValues.pqd_type === 'QL-2' || masterMultiLevelQLExpection(parentValues, 'QL-2')) && (
        <>
          {/*
            !masterMultiLevelQLExpection accounts for this same field on QL-1
            so as not to display duplicates
          */}
          {!masterMultiLevelQLExpection(parentValues, 'QL-1') && (
            <TextArea
              disabled={disabled}
              label='Specify record retention period (standard is 3 years)'
              name={`${name}.lanl_qc_19_comments`}
              value={value.lanl_qc_19_comments}
            />
          )}
          {/*
            !masterMultiLevelQLExpection accounts for this same field on QL-1
            so as not to display duplicates
          */}
          {masterExHQuestionFilter(
            initialValues,
            `${name}.qa_require`,
          ) && !(value.eval_ded === 'No' && masterMultiLevelQLExpection(parentValues, 'QL-1')) && (
              <RadioButtonGroup
                disabled={disabled}
                label='Will subcontractor be required to implement QA program requirements from sources other than 10 CFR 830, Subpart A, 10 CFR 71 Subpart H, DOE O 414.1D, or NQA-1-2008/1a-2009?'
                name={`${name}.qa_require`}
                options={['Yes', 'No']}
                value={value.qa_require}
              />
            )}
          {/*
            !masterMultiLevelQLExpection accounts for this same field on QL-1
            so as not to display duplicates
          */}
          {value.qa_require === 'Yes' && !(value.eval_ded === 'No' && masterMultiLevelQLExpection(parentValues, 'QL-1')) && (
            <TextArea
              disabled={disabled}
              label='Specify codes and/or standards and the applicable versions'
              name={`${name}.lanl_qc_02d_comments`}
              value={value.lanl_qc_02d_comments}
            />
          )}
          {/*
            !masterMultiLevelQLExpection & !value.eval_ded === 'No' accounts for this same field on QL-1
            so as not to display duplicates
          */}
          {parentValues.supplier_options.Services &&
            masterExHQuestionFilter(
              initialValues,
              `${name}.proc_engin`,
            ) && !(value.eval_ded === 'No' && masterMultiLevelQLExpection(parentValues, 'QL-1')) && (
              <RadioButtonGroup
                disabled={disabled}
                label='Does the procurement include engineering/design services?'
                name={`${name}.proc_engin`}
                options={['Yes', 'No']}
                value={value.proc_engin}
              />
            )}
          {/*
            type_b doesn't need an expection. QL-1 and QL-2 conditions are mutally exclusive
          */}
          {parentValues.supplier_options.Services &&
            !parentValues.supplier_options.Physical &&
            !parentValues.supplier_options.Software &&
            masterExHQuestionFilter(
              initialValues,
              `${name}.type_b`,
            ) && (
              <RadioButtonGroup
                disabled={disabled}
                label='Will subcontractor operate Type B container'
                name={`${name}.type_b`}
                options={['Yes', 'No']}
                value={value.type_b}
              />
            )}
        </>
      )}
      {(parentValues.pqd_type === 'QL-3' || masterMultiLevelQLExpection(parentValues, 'QL-3')) && (
        <>
          {/*
            !masterMultiLevelQLExpection accounts for this same field on QL-1 or QL-2
            so as not to display duplicates
          */}
          {masterExHQuestionFilter(
            initialValues,
            `${name}.qa_require`,
          ) && !masterMultiLevelQLExpection(parentValues, ['QL-1', 'QL-2']) && (
              <RadioButtonGroup
                disabled={disabled}
                label='Will subcontractor be required to implement QA program requirements from sources other than DOE O 414.1D?'
                name={`${name}.qa_require`}
                options={['Yes', 'No']}
                value={value.qa_require}
              />
            )}
          {/*
            !masterMultiLevelQLExpection accounts for this same field on QL-1 or QL-2
            so as not to display duplicates
          */}
          {value.qa_require === 'Yes' && !masterMultiLevelQLExpection(parentValues, ['QL-1', 'QL-2']) && (
            <TextArea
              disabled={disabled}
              label='Specify codes and/or standards including version, or the source documents and version of the codes and/or standards'
              name={`${name}.lanl_qc_01d_comments`}
              value={value.lanl_qc_01d_comments}
            />
          )}
          {/*
            !masterMultiLevelQLExpection accounts for this same field on QL-1 or QL-2
            so as not to display duplicates
          */}
          {parentValues.supplier_options.Services &&
            masterExHQuestionFilter(
              initialValues,
              `${name}.proc_engin`,
            ) && !masterMultiLevelQLExpection(parentValues, ['QL-1', 'QL-2']) && (
              <RadioButtonGroup
                disabled={disabled}
                label='Does the procurement include engineering/design services?'
                name={`${name}.proc_engin`}
                options={['Yes', 'No']}
                value={value.proc_engin}
              />
            )}
        </>
      )}
    </>
  );
}

export default Lanl;
