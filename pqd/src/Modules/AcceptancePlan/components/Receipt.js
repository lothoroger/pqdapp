
import Grid from '@mui/material/Grid';
import { TextField, TextArea } from '../../../components/formik';


function Receipt(props) {
  const { value, name, disabled } = props;
  return (
    <>
    <Grid container
        alignItems="center"
        spacing={3}
        style={{
          fontSize: '1rem',
          fontWeight: 'bold',
          marginBottom: '10px'
        }}
          >
      <Grid item xs={4} >
        <TextArea
          disabled = { disabled}
          label='Characteristic ID'
          name= {`${name}.characteristic_id`}
          value={value.characteristic_id}
        />
      </Grid>
      <Grid item xs={6}>
        <TextArea
        disabled = { disabled}
          label='Additional Instructions or Comments'
          name={`${name}.comment`}
          value ={value.comment}
        />
    </Grid>
    </Grid>
    <br></br>
    </>
  );
}

export default Receipt;
