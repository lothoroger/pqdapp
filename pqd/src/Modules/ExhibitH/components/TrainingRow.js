import moment from 'moment';
import Grid from '@mui/material/Grid';
import { DatePicker, TextArea } from '../../../components/formik';

function TrainingRow({ disabled, name, value }) {
  return (
      <Grid container spacing={2} alignItems='baseline'>
        <Grid item xs={12} md={3}>
          <DatePicker
            disabled={disabled}
            label='Course Date'
            name={`${name}.date`}
            maxDate={moment()}
            value={value.date}
          />
        </Grid>
        <Grid item xs={12} md={9}>
          <TextArea
            disabled={disabled}
            label='Training/Instruction Course Title or Topic'
            name={`${name}.name`}
            value={value.name}
          />
        </Grid>
      </Grid>
  );
}

export default TrainingRow;
