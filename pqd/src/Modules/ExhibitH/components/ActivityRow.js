
import Grid from '@mui/material/Grid';
import { TextArea } from '../../../components/formik';

function ActivityRow({ disabled, name, value }) {

  return (
    <Grid container spacing={1} alignItems='baseline'>
      <Grid item xs={10}>

        <TextArea
          disabled={disabled}
          label='List activities and inspections to be witnessed/performed'
          name={`${name}.activity_witness`}
          value={value.activity_witness}
        />
      </Grid>
    </Grid>
  );
}

export default ActivityRow;
