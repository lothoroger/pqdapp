import { Grid } from '@mui/material';
import IQPA from '../../../images/iqpa_logo.jpg';

export const HeaderPrint = () => {
  return (
    <Grid
      container
      justifyContent='center'
    >
      <Grid item xs={3}>
        <img src={IQPA} alt='IQPA_logo' />
      </Grid>
      <Grid item xs={9}>
        <div
          style={{
            textAlign: 'right',
            fontSize: '1.4rem',
            fontWeight: 'bold',
            whiteSpace: 'nowrap',
          }}
        >
          Quality Assurance Deliverable Requirements for <br />
          Subcontractors
          <h4
            style={{
              textAlign: 'right',
              margin: 0,
              fontSize: '1rem',
            }}
          >
            Institutional Quality & Performance Assurance Division
          </h4>
        </div>
      </Grid>
    </Grid>
  );
};

export default HeaderPrint;
