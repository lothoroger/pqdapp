import {
  Typography,
  Tooltip,
  Grid,
  Table,
  TableRow,
  TableCell,
  TableHead,
  TableBody,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import {
  Select,
  CheckboxGroup,
  FieldRows,
  TextArea,
} from '../../../components/formik';
import toolTipIcon from '../../../images/tooltip_icon.png';

import {
  FD102_104TierTwoQuestions,
  FD102_104TierThreeQuestions,
  FD102_104TierFourQuestions,
  FD102_104TierTwoComments,
  FD102_104TierThreeComments,
  FD102_104TierFourComments,
  FD102_104TierFiveQuestions,
  FD102_104TierTwoCommentsPrint,
  FD102_104TierThreeCommentsPrint,
  FD102_104TierFourCommentsPrint,
  FD102_104SupplierComment
} from '../AcceptancePlanForm/constants';
import { blankItemRow } from '../AcceptancePlanForm/helpers';
import ItemRow from './ItemRow';
import { Fieldset } from '../../../components/forms';
import AttributeTable from './AttributeTable';

const useStyles = makeStyles()((theme) => ({
  th: {
    backgroundColor: '#C4C4C4',
    border: '1px solid black'
  }
}));

function FD102({ disabled, name, value, printRender, parentValues }) {
  const { classes } = useStyles();
  value.fd = parentValues.fd;
  return (
    <>

      <Typography>
        Identify Any Additional Specific Item Attributes and Acceptance Criteria
        <Tooltip
          placement="top"
          arrow
          title={
            <>
              Identifying items below is only required if specific item
              attributes and acceptance criteria need to be identified per a
              specification or instruction. (e.g. Glovebox, HEPA filters, etc.)
            </>
          }
        >
          <img src={toolTipIcon} width={'20px'} height={'20px'} />
        </Tooltip>
      </Typography>
      <Fieldset style={{ margin: '20px' }}>
        <FieldRows
          addRowButtonText='Add Item Attributes and Acceptance Criteria'
          allowRemoveFirst
          blankRow={blankItemRow}
          component={ItemRow}
          disabled={disabled}
          name={`${name}.items`}
          removeRowButtonText='Remove Document'
          values={value.items}
        />
      </Fieldset>
      <Select
        disabled={disabled}
        label={
          <>
            Management Level (ML)
            <Tooltip
              placement="top"
              arrow
              title={
                <>
                  see AP-341-502,{' '}
                  <em>
                    Management Level Determination section 1.0 for applicability
                    of Management Levels.
                  </em>
                </>
              }
            >
              <img src={toolTipIcon} width={'20px'} height={'20px'} />
            </Tooltip>
          </>
        }
        name={`${name}.mlf102`}
        options={['ML-1', 'ML-2', 'ML-3', 'ML-4', 'N/A']}
        style={{ maxWidth: '300px' }}
      />
      <Typography style={{ marginBottom: '10px' }}>
        Include the following with optional comments and option to indicate
        attribute verified at source verification for the following:
      </Typography>
      <AttributeTable
        questions={FD102_104TierTwoQuestions}
        tier='two'
        name='FD102'
        value={value}
        disabled={disabled}
        comments={printRender ? FD102_104TierTwoCommentsPrint : FD102_104TierTwoComments}
        key='two'
        printRender={printRender}
      />
      {/* Tier Three Question */}
      <Typography style={{ marginBottom: '10px' }}>
        Indicate which of the following are applicable. If applicable, indicate
        if attribute will be verified at source verification and include any
        applicable comments:
      </Typography>
      <AttributeTable
        questions={FD102_104TierThreeQuestions}
        tier='three'
        name='FD102'
        value={value}
        disabled={disabled}
        comments={printRender ? FD102_104TierThreeCommentsPrint : FD102_104TierThreeComments}
        key='three'
        printRender={printRender}
      />
      {/* Tier Four Question */}
      <Typography style={{ marginBottom: '10px' }}>
        Indicate which of the following are applicable and include any
        applicable comments:
      </Typography>
      <AttributeTable
        questions={FD102_104TierFourQuestions}
        tier='four'
        name='FD102'
        value={value}
        disabled={disabled}
        comments={printRender ? FD102_104TierFourCommentsPrint : FD102_104TierFourComments}
        key='four'
        printRender={printRender}
      />
      <Grid container spacing={3} style={{ borderTop: '1px solid black' }}>
        <Grid item xs={3}><Typography>Supplier Documentation</Typography></Grid>
        <Grid item xs={printRender ? 7 : 5}>
          <TextArea
            label={printRender ? FD102_104SupplierComment : 'Supplier Documentation Comments (Optional)'}
            disabled={disabled}
            name={`${name}.supplier_docs`}
          />
        </Grid>
        <Grid item xs={printRender ? 2 : 4}>
          <CheckboxGroup
            disabled={disabled}
            name={`${name}.supplier_attr`}
            display="block"
            options={[
              [
                'Attribute will be verified in Source Verification report',
                'Attribute',
              ],
            ]}
          />
        </Grid>
      </Grid>
      <CheckboxGroup
        disabled={disabled}
        label='Instructions and Comments for IQPA Receipt Inspectors (if none apply, leave this section blank):'
        name={`${name}.tier_five_questions`}
        options={FD102_104TierFiveQuestions.slice(0, 2)}
      />
      <TextArea
        label='Other Comments:'
        disabled={disabled}
        name={`${name}.other_comments`}
        value={value.other_comments}
      />
      {printRender
        ? <Grid container justifyContent='center'>
          <Grid item xs={12} style={{ marginBottom: '20px' }}>
            <Typography >
              Unless otherwise specified in Section 7, the acceptance method may include a
              sampling of items for each Purchase Order line item. Use of a random sample plan is the
              decision of the inspection/test personnel performing the acceptance activities.
            </Typography>
          </Grid>
          <Grid item xs={12} style={{ marginBottom: '20px' }}>
            <Typography >
              When used, sampling plans shall use ANSI/ASQ Z 1.4 (latest edition)
              Table I and Table II-A to determine the sample size. Minimum general
              inspection levels are assigned according to the table below:
            </Typography>
          </Grid>
          <Grid style={{ marginBottom: '20px' }}>
            <Table >
              <TableHead>
                <TableRow>
                  <TableCell className={classes.th}>
                    Quality Level
                  </TableCell>
                  <TableCell className={classes.th}>
                    QL-1
                  </TableCell>
                  <TableCell className={classes.th}>
                    QL-2
                  </TableCell>
                  <TableCell className={classes.th}>
                    QL-3
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell className={classes.th}>
                    General inspection levels for use with Table I of ANSI/ASQ Z 1.41
                  </TableCell>
                  <TableCell style={{ border: '1px solid black', textAlign: 'center' }}>II</TableCell>
                  <TableCell style={{ border: '1px solid black', textAlign: 'center' }}>II</TableCell>
                  <TableCell style={{ border: '1px solid black', textAlign: 'center' }}>I</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Grid>
          <Grid item xs={12} style={{ marginBottom: '20px' }}>
            <Typography >
              If the sample contains a number of items that fail one or more acceptance criteria
              that exceeds the reject quantity as specified for an Acceptable Quality Level (AQL)
              of 4.0 per Table II-A, the lot will be failed.  If the sample contains a number of
              items that fail one or more acceptance criteria that does not exceed the reject
              quantity as specified for an Acceptable Quality Level (AQL) of 4.0 per Table II-A,
              the lot will be failed for Quality QL-1 and QL-2 procurements and accepted for QL-3
              procurements (with the exception of the failed items).
              <br />Any items or lots that are failed must be dispositioned according to P330-6
              and an NCR must be initiated.
            </Typography>
          </Grid>
        </Grid> : null}

    </>
  );
}

export default FD102;
