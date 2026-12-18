import { Typography } from '@mui/material';
import {
  CheckboxGroup,
  RadioButtonGroup,
  TextArea,
} from '../../../components/formik';
import { tierOneQuestions } from '../ExhibitHForm/constants';

const MasterExHQNR = ({ disabled, value, name, parentValues }) => {
  return (
    <div
      style={{
        border: '1px solid lightgrey',
        borderRadius: '5px 5px',
        padding: '30px',
        marginBottom: '16px'
      }}
    >
      <Typography variant="h4" style={{ fontWeight: 'bold', color: '#000F7E' }}>
        Master Exhibit H Questionnaire
      </Typography>
      <Typography>
        <span style={{ color: 'red' }}>Note:</span>{' '}
        <span style={{ color: 'blue', fontStyle: 'italic' }}>
          This form is to develop a new Master Exhibit H. To develop a new Task
          Order/Release Exhibit H against a Master, you must click on the
          associated Master Exhibit H ID, then the button “Create a Task
          Order/Release Exhibit H”.
        </span>
      </Typography>
      <RadioButtonGroup
        options={['Yes', 'No']}
        label={
          'Can other P-TSMEs create Task Order/Release under this Master Exhibit H?'
        }
        display="block"
        name={`${name}.task_order_release`}
        disabled={disabled || parentValues.release}
        value={value.task_order_release}
      />
      <RadioButtonGroup
        options={['Yes', 'No']}
        label={
          <>
            Do you want to identify a Supplier?
            <Typography>
              <span style={{ color: 'red' }}>Note:</span>{' '}
              <span style={{ color: 'blue', fontStyle: 'italic' }}>
                If this is a Request for Proposal (RFP), one Exhibit H may be
                used. However, if multiple Suppliers are going to be awarded,
                separate Exhibit H’s must be generated for each Supplier. For
                questions, please reach out to
              </span>{' '}
              <a
                style={{
                  textDecoration: 'none',
                  fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
                  fontStyle: 'italic',
                }}
                alt="link to PQD user guide"
                href={'mailto:iqpa-pq@lanl.gov?subject=Exhibit H Questions'}
                target="_blank"
                rel="noreferrer"
              >
                iqpa-pq@lanl.gov.
              </a>
            </Typography>
          </>
        }
        display="block"
        name={`${name}.supplier`}
        disabled={disabled || parentValues.release}
        value={value.supplier}
      />
      {value.supplier === 'Yes' && (
        <TextArea
          label={'Identify one (1) Supplier Name'}
          display="block"
          name={`${name}.supplier_comments`}
          disabled={disabled || parentValues.release}
          value={value.supplier_comments}
        />
      )}
      <TextArea
        label={
          <Typography>
            What is the scope of work (SOW)?
            <br />
            <span style={{ color: 'red' }}>Note:</span>{' '}
            <span style={{ color: 'blue', fontStyle: 'italic' }}>
              Describe the scope of work included in this contract
            </span>
          </Typography>
        }
        display="block"
        name={`${name}.sow_comments`}
        disabled={disabled || parentValues.release}
        value={value.sow_comments}
      />
      <TextArea
        label={
          <Typography>
            Who is the Owning Organization? <br />
            <span style={{ color: 'red' }}>Note:</span>{' '}
            <span style={{ color: 'blue', fontStyle: 'italic' }}>
              List the Owning Organization (ALD, Division, Group).
            </span>
          </Typography>
        }
        display="block"
        name={`${name}.owning_org_comments`}
        disabled={disabled || parentValues.release}
        value={value.owning_org_comments}
      />
      <CheckboxGroup
        label="Select all Quality Levels that apply:"
        name={`${name}.pqd_type`}
        display="block"
        control="checkbox"
        options={tierOneQuestions}
        value={value.pqd_type}
        disabled={disabled || parentValues.release}
      />
    </div>
  );
};

export default MasterExHQNR;
