import { Grid, TableRow } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import FieldCell from '../../../components/FieldCell';
import PrintTable from '../../../components/PrintTable';
import { softwareGradeSummary } from '../Form2033Form/helpers';
import moment from 'moment';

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
  pqd: {},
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

function Form2033View(props) {
  const { form2033 } = props;
  const { classes, cx } = useStyles();
  return (
    <div>
      <Grid
        container
        justifyContent="space-between"
        alignItems="baseline"
        className={classes.section}
      >
        <Grid item>
          <h2>
            <span className={classes.status}>
              <span
                className={cx(
                  classes.pqd,
                  classes[
                    /Completed/.test(form2033.status) ? 'approved' : 'pending'
                  ]
                )}
              >
                {form2033.status}
              </span>
            </span>
          </h2>
        </Grid>
        <Grid item>
          Last Update:{' '}
          <strong>{moment(form2033.updated).format('MMM DD, YYYY')}</strong>
        </Grid>
      </Grid>
      <PrintTable>
        <TableRow>
          <FieldCell width={12} header="Form 2033 ID#" content={form2033.id} />
        </TableRow>
        <TableRow>
          <FieldCell
            width={12}
            header="Software Name"
            content={form2033.software_name}
          />
        </TableRow>
        <TableRow>
          <FieldCell
            width={12}
            header="Software Version"
            content={form2033.version}
          />
        </TableRow>
        <TableRow>
          <FieldCell
            width={12}
            header="Software Grading"
            content={softwareGradeSummary(form2033)}
          />
        </TableRow>
      </PrintTable>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>
          <strong>Software Owner: </strong>
          {form2033.softwareowner?.user?.name}
        </span>
        {form2033.rlm?.user?.name ? (
          <span>
            <strong>Software Owner&apos;s RLM: </strong>
            {form2033.rlm?.user?.name}
          </span>
        ) : null}
        {form2033.ulda?.user?.name ? (
          <span>
            <strong>DA: </strong>
            {form2033.ulda?.user?.name}
          </span>
        ) : null}
        {form2033.sme?.user?.name ? (
          <span>
            <strong>SME: </strong>
            {form2033.sme?.user?.name}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export default Form2033View;
