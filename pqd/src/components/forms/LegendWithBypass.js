import propTypes from 'prop-types';
import { Grid } from '@mui/material';

import Alert from '../Alert';
import { Checkbox } from '../formik';
import { IS_SUPER_ADMIN } from '../../utils/helpers';

function LegendWithBypass(props) {
  const {
    checkboxProps,
    displayMessage = true,
    legend,
    value,
    qual,
  } = props;

  return (
    <>
      <legend>
        <Grid container spacing={2} alignItems='center' justifyContent={IS_SUPER_ADMIN(qual) ? 'space-between' : 'flex-start'}>
          <Grid item>
            {legend}
          </Grid>
          <Grid item>
            {IS_SUPER_ADMIN(qual) &&
              <Checkbox
                controlLabelProps={{ style: { marginBottom: 0 } }}
                groupName='adminBypass'
                {...checkboxProps}
              />
            }
          </Grid>
        </Grid>
      </legend>
      {value && displayMessage &&
        <Alert variant='success' message='Bypassed by Admin' size='sm' />
      }
    </>
  );
}

LegendWithBypass.propTypes = {
  checkboxProps: propTypes.object,
  displayMessage: propTypes.bool,
  legend: propTypes.string.isRequired,
  qual: propTypes.string.isRequired,
  value: propTypes.bool,
};

export default LegendWithBypass;
