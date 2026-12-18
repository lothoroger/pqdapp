import { TableRow, TableBody, TableCell, TableHead, Grid } from '@mui/material';
import Table from '../../../components/Table';
import { getDisplayId, tsme } from '../ExhibitHForm/helpers';
import moment from 'moment';
const SignaturePrint = ({ exhibitH }) => {
  const classes = {
    label: { fontWeight: '600' },
    subLabel: {
      fontSize: '0.85rem',
      fontWeight: '600'
    }
  };

  return (
    <>
      <Grid container item xs={12}>
        <Grid item xs={6}>
          <span
            style={{
              fontSize: '0.85rem',
              fontWeight: '600',
            }}
          >
            Exhibit H ID #: {getDisplayId(exhibitH)}
          </span>{' '}
          <br />
          <span
            style={classes.subLabel}
          >
            Procurement ID #: {exhibitH?.procurement_id}
          </span>
        </Grid>
       <Grid item xs={6} style={{ textAlign: 'right' }}>
          <span
            style={classes.subLabel}
          >
            Revision: {exhibitH?.__v}
          </span>
        </Grid>
      </Grid>
      <div>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell style={classes.label}>
                Name and Z Number
              </TableCell>
              <TableCell style={classes.label}>
                Signature and Date
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>
                <span style={classes.label}>P-TSME:</span>{' '}
                {exhibitH?.status === 'Approved'
                  ? tsme(exhibitH).name
                  : 'Pending'}{' '}
                <br /> <span style={classes.label}>Z Number:</span>{' '}
                {exhibitH?.status === 'Approved'
                  ? tsme(exhibitH).z_number
                  : 'Pending'}
              </TableCell>
              <TableCell>
                <span style={classes.label}>P-TSME:</span>{' '}
                {exhibitH?.status === 'Approved'
                  ? tsme(exhibitH).name
                  : 'Pending'}{' '}
                <br /> <span style={classes.label}>Date:</span>{' '}
                {exhibitH?.status === 'Approved'
                  ? moment(exhibitH?.updated).format('LLL')
                  : 'Pending'}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </>
  );
};

export default SignaturePrint;
