
import Grid from '@mui/material/Grid';
import { TextArea } from '../../../components/formik';

function DocumentRow({ disabled, name, value }) {

  return (
    <Grid container spacing={2} alignItems='baseline'>
      <Grid item xs={7}>
        <TextArea
          disabled={disabled}
          label='List surveyed document names and numbers (or other identifiers)'
          name={`${name}.cgd_doc_details`}
          value={value.cgd_doc_details}
        />
      </Grid>
      <Grid item xs={3}>
        <TextArea
          disabled={disabled}
          label='Revision'
          name={`${name}.cgd_doc_rev`}
          value={value.cgd_doc_rev}
        />

      </Grid>
    </Grid>
  );
}

export default DocumentRow;
