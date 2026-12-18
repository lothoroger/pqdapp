import PropTypes from 'prop-types';
import { makeStyles } from 'tss-react/mui';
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
import { printRevHistory } from '../Form2033Form/helpers';

const useStyles = makeStyles()((theme) => ({
  // Styled components using @mui/system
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
    breakInside: 'avoid',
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
}));

function RevisionHistory(props) {
  const { form2033, printMode } = props;
  const { classes } = useStyles();

  if (isEmpty(form2033.revision_history) && !printMode) {
    return <Typography variant="h3">No Revision History</Typography>;
  }
  // we do this so the newest entries appear first
  // and we don't manipulate the original history in place
  // For print mode only show the latest non-revision
  let revHistory;
  if (printMode) {
    revHistory = printRevHistory(form2033.revision_history, form2033.__v);
  } else {
    revHistory = [...form2033.revision_history].reverse();
  }
  const contentHandler = (field, name) => {
    if (Array.isArray(field) && name !== 'building_tas') {
      return field.map((field) => Entrymap[field]);
    }
    return Entrymap[field] ? Entrymap[field] : field;
  };
  return revHistory.map((rev, id) => (
    <Paper className={classes.paper} key={id}>
      <Table className={classes.table}>
        <Body>
          <Row>
            <FieldCell header="Change #" content={form2033.revision_history?.length - id} width={4} />
            <FieldCell
              header="Date"
              content={moment(rev.date).format('MM/DD/YYYY')}
              width={4}
            />
            <FieldCell header="Revision #" content={`${rev?.revNum}`} width={4} />
          </Row>
          <TableGrid />

          <Row>
            <FieldCell header="Field" width={4} />
            <FieldCell header="Old Value" width={4} />
            <FieldCell header="New Value" width={4} />
          </Row>
          {rev.fields.map((field) => {
            return (
              <Row key={field.name}>
                <FieldCell
                  content={Entrymap[field.name] || field.name}
                  width={4}
                />
                <FieldCell
                  content={
                    contentHandler(field?.old_value, field.name)
                  }
                  width={4}
                />
                <FieldCell
                  content={
                    contentHandler(field?.new_value, field.name)
                  }
                  width={4}
                />
              </Row>
            );
          })}
        </Body>
      </Table>
    </Paper>
  ));
}

RevisionHistory.propTypes = {
  form2033: PropTypes.object.isRequired,
};

export default RevisionHistory;
