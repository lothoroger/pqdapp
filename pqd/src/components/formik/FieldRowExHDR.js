import propTypes from 'prop-types';
import cloneDeep from 'lodash.clonedeep';
import { makeStyles } from 'tss-react/mui';
import { FieldArray } from 'formik';

import { Button } from '../controls';
import FAIcon from '../../images/icons';

const useStyles = makeStyles()((theme) => ({
  container: {
    marginBottom: theme.spacing(2),
  },
  removeRow: {
    textAlign: 'right',
    fontSize: '0.85em',
    marginTop: -theme.spacing(6),
    marginBottom: theme.spacing(2),
  },
  removeRowButton: {
    color: theme.palette.error.main,
  },
  removeButton: {
    color: theme.palette.error.main,
    marginBottom: theme.spacing(2),
    marginTop: -theme.spacing(2),
  },
}));

function FieldRowExHDR(props) {

  const {
    addRowButtonText,
    allowRemoveFirst,
    removeRowButtonText,
    component: Row,
    disabled,
    name,
    values,
    blankRow,
    parentValues,
  } = props;

  const { classes } = useStyles();

  return (
    <FieldArray
      name={name}
      validateOnChange={false}
      render={(arrayHelpers) => {
        return (
          <div className={!disabled ? classes.container : ''}>
            {values.map((value, i) => (
              <div key={i}>
                <Row
                  disabled={disabled}
                  name={`${name}.${i}`}
                  value={value}
                  parentValues={parentValues}
                />
                {(allowRemoveFirst || i > 0) && !disabled &&
                  <div className={classes.removeRow}>
                    <Button
                      disabled={disabled}
                      className={classes.removeRowButton}
                      onClick={() => arrayHelpers.remove(i)}
                      variant='text'
                      size='small'
                    >
                      <FAIcon icon='archive' left />
                      {removeRowButtonText || 'Remove Row'}
                    </Button>
                  </div>
                }
              </div>
            ))}
            {!disabled &&
              <Button
                color='secondary'
                disabled={disabled}
                onClick={() => arrayHelpers.push(cloneDeep(blankRow))}
                variant='text'
              >
                <FAIcon icon='plus' size='lg' left />
                {addRowButtonText || 'Add Row'}
              </Button>
            }

          </div>
        );
      }}
    />
  );
}

FieldRowExHDR.propTypes = {
  addRowButtonText: propTypes.string,
  removeRowButtonText: propTypes.string,
  allowRemoveFirst: propTypes.bool,
  blankRow: propTypes.object.isRequired,
  component: propTypes.func.isRequired,
  disabled: propTypes.bool,
  name: propTypes.string,
  values: propTypes.arrayOf(propTypes.object),
  parentValue: propTypes.object,
};

export default FieldRowExHDR;
