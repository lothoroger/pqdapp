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
} from '@mui/material';

import Entrymap from './Entrymap';
import FieldCell from '../../../components/FieldCell';
import TableGrid from '../../../components/TableGrid';

const styles = (theme) => ({
  paper: {
    marginBottom: theme.spacing(6),
    overflowX: 'auto',
  },
  sectionTitle: {
    marginBottom: theme.spacing(2),
    fontWeight: 'bold',
  },
  table: {
    border: '1px solid black',
    borderRadius: '4px',
    borderCollapse: 'separate',
    pageBreakInside: 'auto',
    '& tr': {
      pageBreakInside: 'avoid',
      pageBreakAfter: 'auto',
    },
    '& td': {
      borderColor: 'black',
      borderRight: '1px solid',
    },
    '& td:last-child': {
      borderRight: 0,
    },
    // no bottom border on bottom row cells
    '& tr:last-child td': {
      borderBottom: 0,
    },
    // top left cell round top left corner
    '& tr:first-child td:first-child': {
      borderTopLeftRadius: 4,
    },
    // top left cell round top left corner of cell header
    '& tr:first-child td:first-child div:first-child': {
      borderTopLeftRadius: 4,
    },
    // top right cell round top right corner
    '& tr:first-child td:last-child': {
      borderTopRightRadius: 4,
    },
    // top right cell round top right corner of cell header
    '& tr:first-child td:last-child div:first-child': {
      borderTopRightRadius: 4,
    },
    // bottom left cell round bottom left corner
    '& tr:last-child td:first-child': {
      borderBottomLeftRadius: 4,
    },
  },
});

function RevisionHistory(props) {
  const { classes, exhibitH } = props;

  if (isEmpty(exhibitH.revision_history)) {
    return <Typography variant='h3'>No Revision History</Typography>;
  }

  // we do this so the newest entries appear first
  // and we don't manipulate the original history in place
  // const revHistory = [...entry.revision_history].reverse();
  const revHistory = [...exhibitH.revision_history];

  return revHistory.map((exhibitH, id) => (
    <Paper key={id} className={classes.paper}>
      <Table className={classes.table}>
        <Body>
          <Row>
            <FieldCell
              header='User'
              content={`${exhibitH.user.name} (${exhibitH.user.z_number}, ${exhibitH.user.group})`}
              width={8}
            />
            <FieldCell
              header='Date'
              content={moment(exhibitH.date).format('MM/DD/YYYY')}
              width={2}
            />
            <FieldCell header='Revision' content={id + 1} width={2} />
          </Row>
          <TableGrid />

          <Row>
            <FieldCell header='Field' width={4} />
            <FieldCell header='Old Value' width={4} />
            <FieldCell header='New Value' width={4} />
          </Row>
          {

            exhibitH.fields.map((field) => {
              return (
                <Row key={field.name}>
                  <FieldCell
                    content={Entrymap[field.name] || field.name}
                    width={4}
                  />
                  <FieldCell content={field.name === 'clauses' ? field.old_value.sort() : field.old_value} width={4} />
                  <FieldCell content={field.name === 'clauses' ? field.new_value.sort() : field.new_value} width={4} />
                </Row>
              );
            })}
        </Body>
      </Table>
    </Paper>
  ));
}

RevisionHistory.propTypes = {
  exhibitH: PropTypes.object.isRequired,
};

export default withStyles(RevisionHistory, styles);
