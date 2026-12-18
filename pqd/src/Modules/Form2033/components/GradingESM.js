import { TextField, RadioButtonGroup } from '../../../components/formik';
import { grading, ssc_status } from '../Form2033Form/constants';

function GradingESM({ name, value, disabled, classes }) {
  return (
    <>
      <h3 className={classes.questionHeader}>ESM Chapter 21 Additional Grading Criteria</h3>
      <TextField
        name={`${name}.esm_software_id`}
        label="Software ID"
        disabled={disabled}
        value={value.esm_software_id}
      />
      <RadioButtonGroup
        disabled={disabled}
        value={value.management_level}
        label="Management Level"
        inline={false}
        control="checkbox"
        name={`${name}.esm_management_level`}
        display="block"
        options={grading}
      />
      <RadioButtonGroup
        disabled={disabled}
        value={value.ssc_status}
        label="SSC Status"
        inline={false}
        control="checkbox"
        name={`${name}.esm_ssc_status`}
        display="block"
        options={ssc_status}
      />
    </>
  );
}
export default GradingESM;
