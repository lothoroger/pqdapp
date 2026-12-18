import { Grid } from '@mui/material';
import {
  CheckboxGroup,
  TextArea,
} from '../../../components/formik';

function AttributeTable({ questions, tier, name, value, disabled, comments, printRender }) {

  let columnOneLabel = 'Standard Item Attribute';
  if (name !== 'FD103' && tier === 'three') {
    columnOneLabel = 'Optional Item Attributes and Criteria';
  }
  if (name !== 'FD103' && tier === 'four') {
    columnOneLabel = 'Special Shipping Attributes and Criteria';
  }
  if (name === 'FD103' && tier === 'one') {
    columnOneLabel = 'Select Method(s)';
  }
  const table = questions.map((question, i) => {
    if (name !== 'FD103' && tier === 'two') {
      if (!value.tier_two_questions) {
        // If not, initialize it as an empty object
        value.tier_two_questions = {};
      }
      value.tier_two_questions[question[1]] = true;
    }

    const checkForTrue = value[`tier_${tier}_questions`]
      ? Object.keys(value[`tier_${tier}_questions`])
        .filter((key) => value[`tier_${tier}_questions`][key] === true)
        .includes(question[1])
      : false;

    if (!checkForTrue) {
      value[`tier_${tier}_comments_${i}`] = '';
      value[`tier_proc_comments_${i}`] = '';
      value[`tier_${tier}_attr_${i}`] = { Attribute: false };
    }
    return (
      <Grid container alignContent='center' alignItems='center' spacing={3} key={`${i}-${tier}`} style={{ marginTop: '10px' }}>
        <Grid item xs={name !== 'FD103' ? 3 : 2}>
          <CheckboxGroup
            disabled={name !== 'FD103' && tier === 'two' ? true : disabled}
            inline={false}
            control="checkbox"
            name={`${name}.tier_${tier}_questions`}
            display="block"
            options={[question]}
          />
        </Grid>
        <Grid item xs={printRender ? 7 : 5}>
          <TextArea
            label={comments[i]}
            name={`${name}.tier_${tier}_comments_${i}`}
            value={value?.[`tier_${tier}_comments_${i}`]}
            disabled={checkForTrue ? disabled : true}
          />
        </Grid>
        {name === 'FD103'
          ? <Grid item xs={5} style={ name !== 'FD103' ? { marginTop: '25px' } : {}}>
            <TextArea
              label='Procedure(s) or method(s) to be used'
              name={`${name}.tier_proc_comments_${i}`}
              value={value?.[`tier_proc_comments_${i}`]}
              disabled={checkForTrue ? disabled : true}
            />
          </Grid>
          : tier !== 'four'
            ? <Grid item xs={printRender ? 2 : 4}>
              <CheckboxGroup
                disabled={checkForTrue ? disabled : true}
                name={`${name}.tier_${tier}_attr_${i}`}
                display="block"
                options={[
                  [
                    'Attribute will be verified in Source Verification report',
                    'Attribute',
                  ],
                ]}
              />
            </Grid> : null}

      </Grid>
    );
  });

  return (
    <>
      <Grid
        container
        alignItems="center"
        spacing={3}
        style={{
          fontSize: '1rem',
          fontWeight: 'bold',
          borderBottom: '1px solid',
          marginBottom: '10px',
        }}
      >
        <Grid item xs={name !== 'FD103' ? 3 : 2}>
          {columnOneLabel}
        </Grid>
        <Grid item xs={name !== 'FD103' ? 6 : 5}>
          {name !== 'FD103' ? 'Optional Comments' : 'Comments'}
        </Grid>
        {tier !== 'four'
          ? <Grid item xs={name !== 'FD103' ? 3 : 5}>
            {name !== 'FD103' ? 'Verified at source verification' : 'Procedure(s) used for Method'}
          </Grid> : null}
      </Grid>
      <Grid style={{ marginBottom: '20px' }}>
        {table}
      </Grid>
    </>
  );
}

export default AttributeTable;
