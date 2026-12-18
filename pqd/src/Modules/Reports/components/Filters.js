import React from 'react';
import isEmpty from 'lodash.isempty';
import { Grid, Typography } from '@mui/material';

import FieldRows from '../../../components/formik/FieldRows';
import FilterRow from './FilterRow';
import TabPanel from './TabPanel';

const Filters = ({ blankRow, initialValues, values, panelProps, }) => {

  return (
    <TabPanel {...panelProps}>
      {isEmpty(values) && (
        <div style={{ padding: '16px' }}>
          <Typography variant='h6'>
            Having no filters will retrieve all records
          </Typography>
        </div>
      )}
      {!isEmpty(values) && (
        <Grid container spacing={4} alignItems='baseline'>
          <Grid item xs={12} md={4}>
            <Typography variant='body1'>Field</Typography>
          </Grid>
          <Grid item xs={12} md={8}>
            <Typography variant='body1'>Value</Typography>
          </Grid>
        </Grid>
      )}
      <FieldRows
        addRowButtonText='Add Filter'
        allowRemoveFirst={true}
        blankRow={blankRow}
        component={FilterRow}
        name='filters'
        removeRowButtonText='Remove Filter'
        values={values}
        initialValues={initialValues}
      />
    </TabPanel>
  );
};

export default Filters;
