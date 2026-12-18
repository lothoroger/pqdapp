import PropTypes from 'prop-types';
import { withStyles } from 'tss-react/mui';
import isEmpty from 'lodash.isempty';
import moment from 'moment';
import {
  Paper,
  Table,
  TableRow as Row,
  TableBody as Body,
  Typography,
  TableHead,
  TableCell,
} from '@mui/material';
import { LinkButton } from '../../../components/controls';

const styles = (theme) => ({
  paper: {
    marginBottom: theme.spacing(6),
    overflowX: 'auto',
    marginTop: '4px',
    border: '1px solid black',
    '& td, th': {
      borderColor: 'black',
      borderRight: '1px solid',
      fontSize: '14px',
      padding: 8
    },
    '& td:last-child': {
      borderRight: 0,
    },
    // no bottom border on bottom row cells
    '& tr:last-child td': {
      borderBottom: 0,
    },
    '& th': {
      backgroundColor: 'rgb(236, 239, 241)',
    },
    '& th:last-child': {
      borderRight: 0,
    },
  },
  subHeader: {
    '& td': {
      borderColor: 'black',
      borderRight: '1px solid',
      padding: 8
    },
    '& td:last-child': {
      borderRight: 0,
    },
    // no bottom border on bottom row cells
    '& tr:last-child td': {
      borderBottom: 0,
    },
    backgroundColor: 'rgb(236, 239, 241)',
  },
});

function LinkedTOReleases(props) {
  const { classes, exhibitH } = props;
  const linkedTOReleases = exhibitH.task_order_releases;
  if (isEmpty(linkedTOReleases)) {
    return <Typography variant='h3'>No Task Order Releases</Typography>;
  }

  return (
    <Paper className={classes.paper}>
      <Table className={classes.table}>
        <TableHead>
          <Row>
            <TableCell colSpan={4}>Master Exhibit H Owner</TableCell>
            <TableCell colSpan={4}>Supplier</TableCell>
            <TableCell colSpan={2}>ORG</TableCell>
            <TableCell colSpan={1}>Date</TableCell>
            <TableCell colSpan={1}>QL(s)</TableCell>
          </Row>
        </TableHead>
        <Body>
          <Row>
            <TableCell
              colSpan={4}
            >{`${exhibitH.tsme.user.name} (${exhibitH.tsme.user.z_number}, ${exhibitH.tsme.user.group})`}</TableCell>
            <TableCell colSpan={4}>
              {exhibitH.masterExHQNR.supplier_comments}
            </TableCell>
            <TableCell colSpan={2}>
              {exhibitH.masterExHQNR.owning_org_comments}
            </TableCell>
            <TableCell colSpan={1}>
              {moment(exhibitH.updated).format('MM/DD/YYYY')}
            </TableCell>
            <TableCell colSpan={1}>
              {Object.keys(exhibitH.masterExHQNR.pqd_type)
                .filter((key) => exhibitH.masterExHQNR.pqd_type[key])
                .join(', ')}
            </TableCell>
          </Row>
          <Row className={classes.subHeader}>
            <TableCell colSpan={4}>
              <Typography variant='body'>
                Task Order/Releases under Master
              </Typography>
            </TableCell>
            <TableCell colSpan={4}>Procurement ID</TableCell>
            <TableCell colSpan={1}>QL</TableCell>
            <TableCell colSpan={3}>Task Order/Release Owner</TableCell>
          </Row>
          {linkedTOReleases.map((release) => {
            return (
              <Row key={release.id}>
                <TableCell colSpan={4}>
                  <LinkButton
                    style={{ cursor: 'pointer' }}
                    to={`/app/exhibit-h/form/${release.id}`}
                    target='_blank'
                  >
                    M-{release.id}
                  </LinkButton>
                </TableCell>
                <TableCell colSpan={4}>{release.procurement_id}</TableCell>
                <TableCell colSpan={1}>{release.pqd_type}</TableCell>
                <TableCell colSpan={3}>
                  {`${release?.user.name} (${release?.user.z_number}, ${release?.user.group})`}
                </TableCell>
              </Row>
            );
          })}
        </Body>
      </Table>
    </Paper>
  );
}

LinkedTOReleases.propTypes = {
  exhibitH: PropTypes.object.isRequired,
};

export default withStyles(LinkedTOReleases, styles);
