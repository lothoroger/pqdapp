import { Grid, Tooltip, Typography } from '@mui/material';
import { TextArea } from '../../../components/formik';
import { generalCriteria } from '../Form2033Form/constants';
import CheckboxGroupF2033 from './CheckboxGroupF2033';
import toolTipIcon from '../../../images/tooltip_icon.png';

const GeneralCriteria = ({ classes, values, locks }) => {
  return (
    <Grid className={classes.section}>
      <CheckboxGroupF2033
        label={
          <Grid className={classes.questionHeader}>
            <Typography>
              <h3>General Software Criteria</h3>
              <p className={classes.questionSubHeader}>
                Check the boxes next to any of the following criteria that apply
                to your software.
              </p>
              <p className={classes.questionSubHeader}>
                The software will be directly used for the design, analysis, or operation of the following:
              </p>
            </Typography>
          </Grid>
        }
        options={generalCriteria}
        name="general_criteria"
        display="block"
        inline={false}
        control="checkbox"
        disabled={locks.form}
        styledCheckbox={true}
        locked={locks.form}
        NA={locks.form}
        style={{ marginBottom: '40px' }}
        checkboxHeader={
          <Grid
            className={classes.questionHeader}
            style={{ marginTop: '30px', marginBottom: '30px' }}
          >
            <Typography className={classes.questionSubHeader}>
              The software contains, utilizes, meets, or performs the following functions:
            </Typography>
          </Grid>
        }
      />
      {values.ltcc && (
        <Typography
          style={{
            color: '#D15900',
            fontSize: '0.85rem',
            fontWeight: '600',
            marginTop: '10px',
          }}
        >
          This software is graded as Less Than Commercially Controlled (LTCC)
          software.
        </Typography>
      )}

<TextArea
        disabled={locks.form}
        label={
          <>
            Additional Justification/Comments (Optional)
            <Tooltip
              interactive={true}
              title={
                <Typography>
                  As applicable, enter any additional information regarding the
                  selections made above. Provided information could include
                  context for a function of the software, how the software may
                  impact a facility, specific support software, licenses, or
                  firmware used for the software package, or other known
                  features of the software.
                </Typography>
              }
              arrow
              placement="top"
            >
              <img src={toolTipIcon} width={'20px'} height={'20px'} />
            </Tooltip>
          </>
        }
        name="general_criteria_comments"
      />
    </Grid>
  );
};

export default GeneralCriteria;
