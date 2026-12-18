import { Grid, Typography } from '@mui/material';

const Rejection = ({ classes, initialValues }) => {
  if (initialValues?.rlm.valid_2033 === 'No') {
    initialValues.rejected_by = 'Software Owner Responsible Line Manager Rejection (RLM)';
    initialValues.rejection_reason = initialValues.rlm.invalid_reason;
  }
  if (initialValues?.ulda.valid_2033 === 'No') {
    initialValues.rejected_by = 'Design Authority (DA) Rejection';
    initialValues.rejection_reason = initialValues.ulda.invalid_reason;
  }
  if (initialValues?.sme.valid_2033 === 'No') {
    initialValues.rejected_by = 'Subject Matter Expert (SME) Rejection';
    initialValues.rejection_reason = initialValues.sme.invalid_reason;
  }

  return (
    <Grid className={classes.section}>
      <Grid className={classes.questionHeader}>
        <Typography className={classes.questionSubHeader}>
          <Typography
            style={{
              color: '#D15900',
              fontSize: '0.85rem',
              fontWeight: '600',
              marginTop: '10px',
            }}
          >
            {initialValues.rejected_by}
          </Typography>
          This Form 2033 has been rejected with the following comment:
        </Typography>
      </Grid>
      {initialValues.rejection_reason}
    </Grid>
  );
};

export default Rejection;
