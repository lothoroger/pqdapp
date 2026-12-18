import { Typography, Grid } from '@mui/material';
import {
  CheckboxGroup,
  TextField,
  TextArea,
  RadioButtonGroup,
  FieldRows,
} from '../../../components/formik';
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
import { blankReceipts } from '../AcceptancePlanForm/helpers';
import Receipt from '../components/Receipt';
import AttributeTable from './AttributeTable';

function FD104({ disabled, name, value, exHValues, printRender }) {
  return (
    <>
      <div
        className='MuiPaper-root jss200 MuiPaper-elevation1 MuiPaper-rounded'
        style={{ padding: '25px' }}
      >
        <Grid
          container
          spacing={2}
          alignItems='baseline'
          justifyContent='space-between'
        >
          <Grid container xs={8} style={{ paddingRight: '25px' }}>
            <Grid item xs={12}>
              <TextField
                disabled={disabled}
                name={`${name}.plan_number`}
                label={exHValues.iesl.ml === 'Yes' ? 'TEA Plan number' : 'IQV Plan number'}
                value={value.plan_number}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                disabled={disabled}
                name={`${name}.plan_revision`}
                label={exHValues.iesl.ml === 'Yes' ? 'TEA Plan Revision' : 'IQV Plan Revision'}
                value={value.plan_revision}
              />
            </Grid>
            <Grid item xs={12}>
              <TextArea
                disabled={disabled}
                name={`${name}.plan_comment`}
                label={exHValues.iesl.ml === 'Yes' ? 'TEA Plan Comments' : 'IQV Plan Comments'}
                value={value.plan_comment}
              />
            </Grid>
          </Grid>
          <Grid container xs={4}>
            <Grid item xs={12}>
              {exHValues.iesl.ml === 'Yes'
                ? <h3>Plan Type: Commerical Grade Dedication (CGD) </h3>
                : <h3>Plan Type: Item/Service Quality Verification (IQV)</h3>}
            </Grid>
          </Grid>
        </Grid>
      </div>
      <h3 style={{ marginTop: '25px' }}>
        Characteristics for Receipt Inspection to verify (section 5.0 on TEAs or
        section 2.0 on IQV plan)
      </h3>
      <FieldRows
        addRowButtonText='Add Receipt Inspection'
        allowRemoveFirst
        blankRow={blankReceipts}
        component={Receipt}
        disabled={disabled}
        name={`${name}.receipts`}
        removeRowButtonText='Remove Receipt Inspection'
        values={value.receipts}
      />

      {/* Tier Two Question */}
      <Typography style={{ marginBottom: '20px' }}>
        Include the following with optional comments and option to indicate
        attribute verified at source verification for the following:
      </Typography>
      <AttributeTable
        questions={FD102_104TierTwoQuestions}
        tier='two'
        name='FD104'
        value={value}
        disabled={disabled}
        comments={printRender ? FD102_104TierTwoCommentsPrint : FD102_104TierTwoComments}
        printRender={printRender}
        key='two'
      />
      {/* Tier Three Question */}
      <Typography style={{ marginBottom: '10px' }}>
        Indicate which of the following are applicable. If applicable allow for
        optional comments and option to indicate attribute verified at source
        verification:
      </Typography>
      <AttributeTable
        questions={FD102_104TierThreeQuestions}
        tier='three'
        name='FD104'
        value={value}
        disabled={disabled}
        comments={printRender ? FD102_104TierThreeCommentsPrint : FD102_104TierThreeComments}
        printRender={printRender}
        key='three'
      />
      {/* Tier Four Question */}
      <Typography style={{ marginBottom: '10px' }}>
        Indicate which of the following are applicable and allow for optional
        comments:
      </Typography>
      <AttributeTable
        questions={FD102_104TierFourQuestions}
        tier='four'
        name='FD104'
        value={value}
        disabled={disabled}
        comments={printRender ? FD102_104TierFourCommentsPrint : FD102_104TierFourComments}
        printRender={printRender}
        key='four'
      />
      <Grid container spacing={3} style={{ borderTop: '1px solid black' }}>
        <Grid item xs={3}><Typography>Supplier Documentation</Typography></Grid>
        <Grid item xs={printRender ? 7 : 5}>
          <TextArea
            label={printRender ? FD102_104SupplierComment : 'Supplier Documentation Comments (Optional)'}
            disabled={disabled}
            name={`${name}.supplier_docs`}
            value={value.supplier_docs}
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
            value={value.supplier_attr}
          />
        </Grid>
      </Grid>
      <h3 style={{ marginBottom: '10px' }}>Sampling Plan</h3>

      <RadioButtonGroup
        disabled={disabled}
        name={`${name}.sampling_plan`}
        options={[
          ['100% of Items are evaluated', 'evaluated'],
          [
            'A sample of the items is evaluated as decribed in the TEAP or IQV Plan',
            'plan',
          ],
        ]}
        value={value.sampling_plan}
      />

      <CheckboxGroup
        disabled={disabled}
        label="Instructions and Comments for IQPA Receipt Inspectors (if none apply, leave this section blank):"
        name={`${name}.tier_five_questions`}
        options={FD102_104TierFiveQuestions.slice(2)}
      />

      <TextArea
        disabled={disabled}
        name={`${name}.other_comments`}
        label='Other Comments:'
        value={value.other_comments}
      />
    </>
  );
}

export default FD104;
