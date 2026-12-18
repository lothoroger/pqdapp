
import Grid from '@mui/material/Grid';
import { TextField, TextArea } from '../../../components/formik';

function CriteriaRow({ disabled, name, value }) {
  return (
    <>
      <Grid container spacing={2} alignItems="baseline">
        <Grid item xs={12} md={2}>
          <TextField
            disabled={disabled}
            label="Characteristic ID"
            name={`${name}.characteristic_id`}
            value={value.characteristic_id}
          />
        </Grid>
        <Grid item xs={12} md={2}>
          <TextArea
            disabled={disabled}
            label="Additional Instructions or Comments"
            name={`${name}.comments`}
            value={value.comments}
          />
        </Grid>
      </Grid>
    </>
  );
}

export default CriteriaRow;
