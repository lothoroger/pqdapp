import React, { useState } from 'react';
import { Grid, Typography } from '@mui/material';
import { connect, getIn } from 'formik';
import {
  Select,
  TextField,
  CheckboxGroup,
  RadioButtonGroup,
} from '../../../components/formik';

import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

import fieldMap from '../utils/fieldMap';
import MultiSelectHook from '../../../components/formik/MultiSelectHook';
import moment from 'moment';

const fieldOptionsGroups = Object.keys(fieldMap)?.map((section) => {
  return {
    label: section,
    options: Object.keys(fieldMap[section])?.map((key) => {
      const field = fieldMap[section][key];
      const option = {
        label: field.humanName,
        value: `${section}.${key}`,
      };

      return option;
    })
  };
});

const DateRange = (props) => {
  const [startDate, setStartDate] = useState(new Date(props.value.startDate));
  const [endDate, setEndDate] = useState(new Date(props.value.endDate));

  return (
  <>
    <Select
      name={`${props.name}.range`}
      value={props?.value?.range}
      options={[
        'Last 7 days',
        'Last 30 days',
        'Last 90 days',
        'Last year',
        'Previous Calendar Month',
        'Current Calendar Month',
        'Older than 7 days',
        'Older than 30 days',
        'Older than 90 days',
        'Older than a year',
        'Custom Date Range',
      ]}
      style={{ maxWidth: 300 }}
    />
    {props?.value?.range === 'Custom Date Range' &&
      <>
        <Grid>
          <Typography>Start Date</Typography>
          <DatePicker
            selected={startDate}
            onChange={(date) => {
              setStartDate(date)
              props.value.startDate = date
              props.formik.setFieldValue(`${props.name}.start_date`, moment(props.value.startDate).format('L'))
            }}
            style={{ border: 'none', outline: 'none' }}
            name={`${props.name}.start_date`}
            // value={moment(props.value.startDate).format('L')}
          />
          {/* <FAIcon icon='calendar-alt' /> */}
        </Grid>
        <Typography>End Date</Typography>
        <DatePicker
          name={`${props.name}.end_date`}
          style={{ maxWidth: 300 }}
          selected={endDate}
          onChange={(date) => {
              setEndDate(date)
              props.value.endDate = date
              props.formik.setFieldValue(`${props.name}.end_date`, moment(props.value.endDate).format('L'))
            }}
          // value={moment(props.value.endDate).format('L')}
        />
      </>
    }
  </>
  );
};

function FilterRow(props) {
  const { name, value, formik, initialValues } = props;
  const field = getIn(fieldMap, value.field);
  if (typeof value.value === 'object' && Object.values(value.value).every((value) => !value)) {
    value.value = '';
  }
  return (<>
    <Grid container spacing={4}>
      <Grid item xs={12} md={4}>
        <Select
          name={`${name}.field`}
          onChange={() => formik.setFieldValue(`${name}.value`, '')}
          options={fieldOptionsGroups}
        />
      </Grid>
      <Grid item xs={12} md={8}>
        {field.type === 'radio' &&
          <RadioButtonGroup
            inline={field.options.length < 3}
            name={`${name}.value`}
            value={value.value}
            options={field?.options}
          />
        }
        {field.type === 'multiSelect' &&
          <MultiSelectHook
            name={`${name}.value`}
            value={value.value}
            options={field?.options}
            defaultValue={value.value || []}
          />
        }
        {field.type === 'check' &&
          <CheckboxGroup
            inline={field.options.length < 3}
            name={`${name}.value`}
            value={value.value}
            options={field?.options}
          />
        }
        {field.type === 'date' &&
          <DateRange
            name={`${name}.value`}
            value={value.value}
            formik={formik}
            initialValues={initialValues}
          />
        }
        {field.type === 'number' &&
          <TextField
            name={`${name}.value`}
            value={value.value}
            helperText='ie. 1 OR 1, 2, 5'
          />
        }
        { // default case, ie. no type specified
        (!field?.type || field.type === 'textarea') &&
          <TextField
            name={`${name}.value`}
            value={value.value}
            helperText='Comma separate multiple key words'
          />
        }
      </Grid>
    </Grid>
  </>);
}

export default connect(FilterRow);
