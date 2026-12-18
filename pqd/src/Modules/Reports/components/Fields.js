import React from 'react';
import pull from 'lodash.pull';
import pullAll from 'lodash.pullall';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@mui/material';

import TableGrid from '../../../components/TableGrid';
import TabPanel from './TabPanel';
import { Checkbox } from '../../../components/formik';
import fieldMap from '../utils/fieldMap';
import { connect } from 'formik';
import FAIcon from '../../../images/icons';
import { makeStyles } from 'tss-react/mui';

// build a usable formik field set from the field map
const fields = {};
Object.keys(fieldMap).forEach((section) => {
  fields[section] = Object.keys(fieldMap[section])?.map((key) => {
    const { humanName, text } = fieldMap[section][key];

    return {
      humanName,
      name: key,
      option: ['', key],
      text
    };
  });
});

/**
 * Each section of the form gets it's own set of fields
 */
const FieldsSection = connect((props) => {
  const useStyles = makeStyles()((theme) => ({
    head: {
      '& th': {
        fontWeight: 'bold'
      }
    },
    section: {
      marginBottom: theme.spacing(2)
    }
  }));
  const { classes } = useStyles();
  const { formik, section, title, values } = props;

  // checks all the other boxes the same as the 'all' box
  function checkAll() {
    // get 'after click' state by inverting current state
    const checked = !values.fields[section].all;

    const allValues = {};
    const sectionFields = [];
    Object.keys(values.fields[section]).forEach((field) => {
      allValues[field] = checked;

      if (field !== 'all') {
        sectionFields.push(`${section}.${field}`);
      }
    });

    formik.setFieldValue(`fields.${section}`, allValues);

    // update the order list
    let { order } = values;

    if (checked) {
      // add a new list item to the bottom
      order = order.concat(sectionFields);
    } else {
      // remove all the section fields from the list item
      pullAll(order, sectionFields);
    }

    formik.setFieldValue('order', order);
  }

  // unchecks the 'all' box when one of the other boxes is unchecked
  function unCheckAll(fieldName) {
    console.log(
      `${section}.${fieldName}`,
      !values.fields[section][fieldName] ? 'checked' : 'unchecked'
    );
    // get 'after click' state by inverting current state
    const checked = !values.fields[section][fieldName];

    // uncheck the check all box
    formik.setFieldValue(
      `fields.${section}.all`,
      checked && values.fields[section].all
    );

    // update the order list
    const { order } = values;
    const field = `${section}.${fieldName}`;

    if (checked) {
      // add a new list item to the bottom
      order.push(field);
    } else {
      // remove the list item
      pull(order, `${section}.${fieldName}`);
    }

    formik.setFieldValue('order', order);
  }

  return (
    <Accordion>
      <AccordionSummary
        expandIcon={<FAIcon icon='chevron-down' />}
        aria-label='Expand'
        aria-controls={`Select All ${section} fields`}
      >
        <Checkbox
          groupName={`fields.${section}`}
          value={values.fields?.[section]?.all}
          onChange={() => checkAll()}
          option={['', 'all']}
          controlLabelProps={{
            onClick: (e) => e.stopPropagation(),
            onFocus: (e) => e.stopPropagation()
          }}
        />
        {title}
      </AccordionSummary>
      <AccordionDetails>
        <Table>
          <TableHead className={classes.head}>
            <TableRow>
              <TableCell colSpan={1}></TableCell>
              <TableCell colSpan={4}>Field Name</TableCell>
              <TableCell colSpan={7}>Field Text</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableGrid />
            {fields[section].map((field) => (
              <TableRow key={field.name}>
                <TableCell colSpan={1}>
                  <Checkbox
                    groupName={`fields.${section}`}
                    option={field.option}
                    onChange={() => unCheckAll(field.name)}
                    value={values.fields?.[section]?.[field.name]}
                  />
                </TableCell>
                <TableCell colSpan={4}>{field.humanName}</TableCell>
                <TableCell colSpan={7}>{field.text}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </AccordionDetails>
    </Accordion>
  );
});

/**
 * Assemble the sections in to the panel
 */
function Fields(props) {
  const { values, panelProps } = props;

  return (
    <TabPanel {...panelProps}>
      <FieldsSection section='Software Grading Information' title='Software Grading Information' values={values} />
      <FieldsSection section='Software Identification/General Criteria/Additional Information' title='Software Identification/General Criteria/Additional Information' values={values} />
      <FieldsSection
        section='Detailed Software Information'
        title='Detailed Software Information'
        values={values}
      />
      <FieldsSection
        section='ESM Chapter 21 Software'
        title='ESM Chapter 21 Software'
        values={values}
      />
      <FieldsSection
        section='rejected'
        title='Rejected'
        values={values}
      />
      <FieldsSection section='signatures' title='User Roles' values={values} />
    </TabPanel>
  );
}

export default Fields;
