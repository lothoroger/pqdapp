import { useState } from 'react';
import { Typography } from '@mui/material';

import {
  RadioButtonGroup,
  CheckboxGroup,
  TextField,
} from '../../../components/formik';
import {
  tierOneQuestions,
  tierTwoQuestions,
  tierTwoQuestionsQL3,
  tierThreeQuestions,
  tierThreeQuestionsQL3,
  tierTwoQuestionsMulti,
  tierTwoQuestionsMultiQL3,
} from '../ExhibitHForm/constants';
import { masterExHQuestionFilter, masterMultiLevelQLExpection, setMasterQL_Level } from '../ExhibitHForm/helpers';
import ExHPart1 from './ExHPart1';
import Lanl from './Lanl';
import Doe from './Doe';
import NonIESL from './NonIESL';

const FormContent = ({
  values,
  initialValues,
  disabled,
  handleProcType,
  handleSupplierOptions,
}) => {
  const [supplierOptionHelperText, setSupplierOptionHelperText] = useState('');

  const tierThreeOptionsHandler = () => {
    if (values.pqd_type === 'QL-2' && values.procurement_type !== 'IESL') {
      return tierThreeQuestions;
    }
    if (values.pqd_type === 'QL-3') {
      return tierThreeQuestionsQL3;
    }
    return tierThreeQuestions.slice(0, 3);
  };

  // handle multi-level & single level Master ExH
  if (values.masterExH) {
    setMasterQL_Level(values);
  }

  // Handle calibration mutual exclusivity from the other checkbox
  if (values.supplier_options.Calibration) {
    values.supplier_options.Calibration = true;
    values.supplier_options.Physical = false;
    values.supplier_options.Services = false;
    values.supplier_options.Software = false;
    values.procurement_type = 'Calibration';
  }

  // Handles QL-3 contruction default values being set
  if (values.supplier_options.Contruction && values.pqd_type === 'QL-3') {
    values.procurement_type = 'LANL';
    values.lanl.proc_engin = 'Yes';
    values.lanl.qa_require = 'No';
    values.supplier_options = {
      Physical: false,
      Services: false,
      Software: false,
      Contruction: true,
    };
  }

  const handleTierTwoQuestionOptions = () => {
    if (values.masterExHQNR.multiLevel) {
      if (values.masterExHQNR.pqd_type['QL-3']) {
        return tierTwoQuestionsMultiQL3;
      }
      return tierTwoQuestionsMulti;
    }
    if ((values.pqd_type === 'QL-3' || values.masterExHQNR.pqd_type['QL-3'])) {
      return tierTwoQuestionsQL3;
    }
    return tierTwoQuestions;
  };

  // handle default values mutal exclusivity for calibration and contruction special cases
  const handleSuppplierOptionsWarnings = () => {
    setSupplierOptionHelperText('calibration sevices');
    setSupplierOptionHelperText('contruction');
    handleSupplierOptions();
  };

  // Set calibration to false whenever not on QL-2
  if (values.pqd_type !== 'QL-2') {
    values.supplier_options.Calibration = false;
  }

  // When SD330 is selected checkboxes are hidden this is just erasing values to avoid potential bugs
  if (values.procurement_type === 'SD330') {
    values.supplier_options.Calibration = false;
    values.supplier_options.Physical = false;
    values.supplier_options.Services = false;
    values.supplier_options.Software = false;
    values.ExH_Part1.cert_conf = 'No';
  }

  // Handles switching to ONLY services after making supplier_manu selection. Sets supplier_manu to blank
  if (
    values.supplier_options.Services &&
    !values.supplier_options.Physical &&
    !values.supplier_options.Software
  ) {
    values.lanl.supplier_manu = '';
  }

  // Set Contruction to false whenever not on QL-3
  if (values.pqd_type !== 'QL-3') {
    values.supplier_options.Contruction = false;
  }

  return (
    <>
      {(!values.masterExH || values.release) && (
        <RadioButtonGroup
        disabled={disabled || (values.release && !values.masterExHQNR.multiLevel) || values.masterExHId}
        inline={false}
        control="checkbox"
        label="Select Procurement Quality Category (QL) from P841-1:"
        name="pqd_type"
        display="block"
        options={values.release
          ? tierOneQuestions.filter((lvl) => values.masterExHQNR.pqd_type[lvl[1]])
          : tierOneQuestions}
      />)}
      {values.procurement_type !== 'SD330' && (values.pqd_type || masterMultiLevelQLExpection(values, ['QL-1', 'QL-2', 'QL-3'])) && (
        <>
          {supplierOptionHelperText &&
            (values.supplier_options.Calibration ||
              values.supplier_options.Contruction) && (
              <Typography
                style={{
                  marginBottom: '10px',
                  fontSize: '0.8rem',
                  fontWeight: 'bold',
                }}
              >
                Selecting {supplierOptionHelperText} will un-select the other
                three options
              </Typography>
          )}
          <div onChange={handleSuppplierOptionsWarnings}>
            <CheckboxGroup
              disabled={disabled || values.release || values.masterExHId}
              inline={false}
              control="checkbox"
              label="Select all that apply:"
              name="supplier_options"
              display="block"
              options={tierThreeOptionsHandler()}
            />
          </div>
        </>
      )}
      <TextField
        disabled={disabled}
        label={
          <>
            Procurement ID (SR, CW, C, or PR number as applicable)
            <p>
              <span style={{ color: 'red' }}>Note:</span>{' '}
              <span style={{ color: 'blue', fontStyle: 'italic' }}>
                Procurement ID is required and must match the type of Ariba
                submission. (i.e. PR number for Purchase Requests, SR number for
                Sourcing Requests, etc.).
              </span>
            </p>
          </>
        }
        name="procurement_id"
        maxLength={30}
        helperText={
          initialValues.status === 'Approved'
            ? 'Editing ONLY the ID will not cause a revision change'
            : null
        }
        placeholder="30 character limit"
      />
      <p>
        <span style={{ color: 'red' }}>Note:</span>{' '}
        <span style={{ color: 'blue', fontStyle: 'italic' }}>
          All changes to the Exhibit H and/or Acceptance Plan must be completed
          within the PQD Tool to be authenticated by the P-TSME. Handwritten or
          digital changes/edits made to the pdf documents are unacceptable.
          P841-1, Section 5.2, 5.3.
        </span>
      </p>
      {((values.pqd_type || masterMultiLevelQLExpection(values, ['QL-1', 'QL-2', 'QL-3'])) && !values.supplier_options.Calibration) && (
        <div onClick={handleProcType}>
          <RadioButtonGroup
            disabled={disabled || values.release || values.masterExHId}
            inline={false}
            control="checkbox"
            label="Select the type of QA Program the subcontractor will use for the procurement:"
            name="procurement_type"
            display="block"
            options={handleTierTwoQuestionOptions()}
          />
        </div>
      )}
      {values.procurement_type === 'SD330' && !values.supplier_options.Calibration && values.pqd_type &&
        masterExHQuestionFilter(initialValues, 'supplier_qa_qc') && (
          <RadioButtonGroup
            disabled={disabled}
            label="Will subcontractor be required to provide a project specific QA/QC plan?"
            name="supplier_qa_qc"
            options={['Yes', 'No']}
          />
      )}
      {(values.supplier_options.Calibration ||
        (values.supplier_qa_qc === 'Yes' &&
          values.procurement_type === 'SD330') ||
        values.procurement_type === 'DOE' ||
        values.procurement_type === 'LANL') && (
        <ExHPart1
          disabled={disabled}
          name="ExH_Part1"
          value={values.ExH_Part1}
          parentValues={values}
          initialValues={initialValues}
        />
      )}
      {((values.pqd_type || masterMultiLevelQLExpection(values, ['QL-1', 'QL-2', 'QL-3'])) &&
          !values.supplier_options.Calibration) && (
        <>
          {values.procurement_type === 'IESL' && (
            <NonIESL
              disabled={disabled}
              name="iesl"
              value={values.iesl}
              parentValues={values}
              initialValues={initialValues}
            />
          )}
          {values.procurement_type === 'DOE' && (
            <Doe
              disabled={disabled}
              name="doe"
              value={values.doe}
              parentValues={values}
              initialValues={initialValues}
            />
          )}
          {values.procurement_type === 'LANL' && (
            <Lanl
              disabled={disabled}
              value={values.lanl}
              parentValues={values}
              name={'lanl'}
              initialValues={initialValues}
            />
          )}
        </>
      )}
    </>
  );
};

export default FormContent;
