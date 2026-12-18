import { Grid } from '@mui/material';
import { getDisplayId } from '../ExhibitHForm/helpers';
import moment from 'moment';

const FooterPrint = ({ exhibitH, qdClauses, nonQDClauses }) => {
  const formHandler = (clauses) => {
    if (exhibitH?.clauses !== undefined) {
      const qdMatch = clauses[0]?.qc?.includes('QD');
      const QL1Match = clauses[0]?.qc?.includes('QL-1');
      const QL2Match = clauses[0]?.qc?.includes('QL-2');
      const QL3Match = clauses[0]?.qc?.includes('QL-3');
      const cgdMatch = clauses[0]?.qc?.includes('CGD');
      const iqvMatch = clauses[0]?.qc?.includes('IQV');
      switch (true) {
        case qdMatch:
          return 'IQPA-IQ-FD-105';
        case QL1Match:
          return 'IQPA-IQ-FD-106';
        case QL2Match:
          return 'IQPA-IQ-FD-107';
        case QL3Match:
          return 'IQPA-IQ-FD-108';
        case cgdMatch:
          return 'IQPA-IQ-FD-109';
        case iqvMatch:
          return 'IQPA-IQ-FD-110';
        default:
          return 'N/A';
      }
    }
  };
  return (
    <>
      <Grid
        container
        justifyContent="center"
        alignItems="center"
        spacing={2}
        style={{ alignItems: 'start' }}
      >
        <Grid item xs={6}>
        {exhibitH.masterExH ? 'Master' : ''} Exhibit H Part 1 Form: {formHandler(qdClauses)} <br /> {exhibitH.masterExH ? 'Master' : ''} Exhibit H ID #:{' '}
          {getDisplayId(exhibitH)} <br />{' '}
          <span style={{ fontWeight: 'bold' }}>
            Procurement ID #: {exhibitH?.procurement_id}
          </span>
        </Grid>
        <Grid
          item
          xs={6}
          style={{ textAlign: 'right' }}
        >
          {exhibitH.masterExH ? 'Master' : ''} Exhibit H Part 2 Form: {formHandler(nonQDClauses)} <br />
          <span style={{ fontSize: '0.7rem' }}>
            Revised: {moment(exhibitH?.updated).format('L')}
          </span>
          {exhibitH?.masterExHId ? <><br/>Master Ex H ID: {exhibitH.masterExHId}</> : ''}
        </Grid>
      </Grid>
    </>
  );
};

export default FooterPrint;
