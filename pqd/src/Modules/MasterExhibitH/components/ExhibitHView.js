import {
  Grid,
  TableRow,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import FieldCell from '../../../components/FieldCell';
import PrintTable from '../../../components/PrintTable';
import moment from 'moment';
import { useClauses } from '../../ExhibitHClause/components/useClauses';
import { sortBy } from 'lodash';
import { clauseHandler } from '../ExhibitHForm/helpers';
import isEmpty from 'lodash.isempty';

const useStyles = makeStyles()((theme) => ({
  bold: {
    fontWeight: 'bold',
  },
  id: {
    color: theme.palette.primary.main,
    fontWeight: 'bold',
    fontSize: '14pt',
    marginBottom: theme.spacing(4),
  },
  section: {
    marginBottom: theme.spacing(2),
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: theme.spacing(),
  },
  paper: {
    backgroundColor: theme.palette.light,
    padding: theme.spacing(4),
  },
  pending: {
    color: theme.palette.info.main,
  },
  approved: {
    color: theme.palette.success.main,
  },
  rejected: {
    color: theme.palette.error.main,
  },
  pqd: {
  },
  status: {
    textAlign: 'right',
  },
  statusInner: {
    paddingRight: theme.spacing(),
    marginRight: theme.spacing(),
    borderRight: '2px solid',
    borderRightColor: theme.palette.gray[500],
  },
}));

function ExhibitHView(props) {
  const { exhibitH } = props;
  const { classes, cx } = useStyles();
  const allClauses = useClauses();
  if (isEmpty(exhibitH)) {
    return null;
  }
  const clauseList = exhibitH.clauses ? allClauses.filter((clause) => exhibitH.clauses[clause.id]) : [];
  const clauses = clauseHandler(clauseList, exhibitH.clauses, exhibitH);

  const supplierOptions = [];
  if (exhibitH.supplier_options.Physical) {
    supplierOptions.push('Physical Items');
  }
  if (exhibitH.supplier_options.Software) {
    supplierOptions.push('Software Items');
  }
  if (exhibitH.supplier_options.Services) {
    supplierOptions.push('Services');
  }
  if (exhibitH.supplier_options.Calibration) {
    supplierOptions.push('Calibration Services');
  }

  return (
    <div>
      <Grid container justifyContent='space-between' alignItems='baseline' className={classes.section}>
        <Grid item>
          <h2>
            <span
              className={classes.status}
            >
              <span className={cx(classes.pqd, classes[exhibitH.status.toLowerCase()])}>
                {exhibitH.status}
              </span>
              <span className={classes.statusInner}></span>
              <span className={classes.pqd}>{exhibitH.pqd_type}</span>
            </span>
          </h2>
        </Grid>
        <Grid item>Last Update: <strong>{moment(exhibitH.updated).format('MMM DD, YYYY')}</strong></Grid>
      </Grid>
      <PrintTable>
        <TableRow>
          <FieldCell
            width={12}
            header='Procurement ID#'
            content={exhibitH.procurement_id}
          />
        </TableRow>
        <TableRow>
          <FieldCell
            width={12}
            header='Procurement Type'
            content={exhibitH.procurement_type}
          />
        </TableRow>
        {props.procurement_type === '330' && (
          <TableRow>
            <FieldCell
              width={12}
              header='Supplier Will Provide'
              content={supplierOptions.join(', ')}
            />
          </TableRow>
        )}
        <TableRow>
          <FieldCell
            width={12}
            header='Clauses'
            content={() => (
              <>
                {sortBy(clauses, 'qc')
                  .map((c) => (
                    <li key={c.title} style={{ marginBottom: 8, marginLeft: 4 }}>
                      <strong>{c.qc}:</strong> <span style={{ fontSize: '0.8rem' }}>{c.title}</span>
                    </li>
                  ))
                }
              </>
            )}
          />
        </TableRow>
      </PrintTable>
      <div>
        <strong>P-TSME: </strong>
        {exhibitH.tsme.name ? exhibitH.tsme.name : exhibitH.tsme.user?.name}
      </div>
    </div>
  );
}

export default ExhibitHView;
