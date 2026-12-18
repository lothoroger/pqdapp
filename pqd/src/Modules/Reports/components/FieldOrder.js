import React from 'react';
import dot from 'dot-object';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

import { connect } from 'formik';

import TabPanel from './TabPanel';
import fieldMap from '../utils/fieldMap';
import FAIcon from '../../../images/icons';
import { Typography } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { isEmpty } from 'lodash';

// build a usable formik field set from the field map
const fields = {};
Object.keys(fieldMap).forEach((section) => {
  fields[section] = Object.keys(fieldMap[section]).map((key) => {
    const { humanName, text } = fieldMap[section][key];

    return {
      humanName,
      name: key,
      option: ['', key],
      text,
    };
  });
});

// a little function to help us with reordering the result
const reorder = (list, startIndex, endIndex) => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);

  return result;
};

/**
 * Assemble the sections in to the panel
 */
function FieldsOrder(props) {
  const { formik, values, panelProps } = props;
  const useStyles = makeStyles()((theme) => ({
    gripLines: {
      color: theme.palette.disabled,
      marginRight: theme.spacing(2),
    },
    listItem: {
      padding: theme.spacing(),
      backgroundColor: 'white',
      borderWidth: 0,
      borderTopWidth: 1,
      borderColor: theme.palette.light,
      borderStyle: 'solid',
      '&:active': {
        boxShadow: '0px 2px 1px -1px rgb(0 0 0 / 20%), 0px 1px 1px 0px rgb(0 0 0 / 14%), 0px 1px 3px 0px rgb(0 0 0 / 12%)',
        borderRadius: 4,
        padding: theme.spacing(),
      },
    },
    text: {
      marginBottom: theme.spacing(2),
    },
  }));

  const { classes } = useStyles();

  function onDragEnd(result) {
    if (!result.destination) {
      return;
    }

    const order = reorder(
      values.order,
      result.source.index,
      result.destination.index
    );

    formik.setFieldValue('order', order);
  }

  return (
    <TabPanel {...panelProps}>
      {isEmpty(values.order)
        ? (
          <Typography variant='body1' component='div' className={classes.text}>
            No order definition found for this report.  Please create a new report to define an order
          </Typography>
          )
        : (
          <>
            <Typography variant='body1' component='div' className={classes.text}>
              Drag and Drop fields to arrange them in the order you want them displayed in tables and Excel
            </Typography>
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId='field-order'>
                {(provided, snapshot) => (
                  <div {...provided.droppableProps} ref={provided.innerRef}>
                    {values.order.map((field, index) => (
                      <Draggable key={field} draggableId={field} index={index}>
                        {(provided, snapshot) => (
                          <div
                            className={classes.listItem}
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >
                            <FAIcon icon='grip-lines' left className={classes.gripLines} />
                            {dot.pick(field, fieldMap).humanName}
                          </div>
                        )}
                      </Draggable>
                    ))}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </>
          )}
    </TabPanel>
  );
}

export default connect(FieldsOrder);
