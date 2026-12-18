import PropTypes from 'prop-types';
import moment from 'moment';
import { useState } from 'react';
import { makeStyles } from 'tss-react/mui';
import { connect, Formik, Form } from 'formik';

import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';

import Button from '../../controls/Button';
import FAIcon from '../../../images/icons';
import UserSearch from '../UserSearch';
import UserSelect from '../UserSelect';
import UserSignature from './UserSignature';
import { IS_CURRENT_USER } from '../../../utils/helpers';

const useStyles = makeStyles()((theme, { variant }) => ({
  action: {
    margin: 0,
  },
  card: {
    marginBottom: '1rem',
  },
  edit: {
    color: theme.palette.light,
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.4)',
    },
  },
  header: {
    backgroundColor: {
      green: theme.palette.success.main,
      blue: theme.palette.info.main,
    }[variant] || theme.palette.dark,
    borderRadius: '4px 4px 0 0',
    padding: '8px 16px',
  },
  headerText: {
    color: theme.palette.light,
  },
  root: {
    overflow: 'inherit',
  },
}));

/**
 * A place a user can be assigned to be required to sign off on a section of the NCR
 * @extends React
 */
function SignatureBlock(props) {
  const {
    buttonText,
    disabled,
    children,
    formik,
    label,
    name,
    onSubmit,
    values,
    searchProps,
    title = 'Signature Block',
    select,
    validationSchema,
  } = this.props;

  const [locked, setLocked] = useState(disabled || values.status === 'approved');
  const { classes } = useStyles(props, {
    props: props
  });

  /**
   * Submits the signature via ajax and returns the result
   * @param  {[Object]} event Javascript onSubmit event that triggered this function
   * @return {[boolean]} whether or not the signature went through
   */
  async function handleSubmit(values) {
    const formData = {
      ...values,
      date: moment(),
      status: 'approved',
    };

    onSubmit(formData);
  }

  return (
    <Card className={classes.card} classes={{ root: classes.root }}>
      <CardHeader
        action={
          !disabled && locked && IS_CURRENT_USER(values.users?.z_number) &&
          <Button
            variant='text'
            className={classes.edit}
            onClick={setLocked(false)}
            leftIcon='edit'
          >
            Edit
          </Button>
        }
        classes={{ action: classes.action }}
        className={classes.header}
        title={title}
        titleTypographyProps={{
          variant: 'h6',
          className: classes.headerText,
        }}
      />
      <CardContent>
        <Formik
          initialValues={values}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ values, errors, touched, isSubmitting, setFieldValue }) => {
            return (
              <Form>
                {select ? (
                  <UserSelect
                    label={label}
                    name={`${name}.user`}
                    touchedName={name}
                    {...searchProps}
                  />
                ) : (
                  <UserSearch
                    label={label}
                    name={`${name}.user`}
                    selectResult={(user) => formik.setFieldValue(name, {
                      user,
                      status: 'unassigned', // unassigned because the user has not been saved yet.
                      date: moment().format('MM/DD/YYYY'),
                    })}
                    touchedName={name}
                    user={values?.user}
                    {...searchProps}
                  />
                )}

                { // any additional fields you want filled out before signing and the button
                  values.user && ['assigned', 'approved'].includes(values.status) && searchProps.disabled
                    ? locked || IS_CURRENT_USER(values.user.z_number)
                      ? (
                        <>
                          {children}

                          <UserSignature
                            buttonText={buttonText}
                            onClick={handleSubmit}
                            valid={true}
                            values={values}
                          />
                        </>
                        ) : (
                        <div>
                          <FAIcon icon='info-circle' left />
                          {values.user.name} has not yet completed this section.
                        </div>
                        )
                    : null
                }
              </Form>
            );
          }}
        </Formik>
      </CardContent>
    </Card>
  );
}

SignatureBlock.propTypes = {
  buttonText: PropTypes.oneOf(['Approve', 'Submit', 'Sign']),
  children: PropTypes.any,
  color: PropTypes.string,
  initialValues: PropTypes.object,
  disabled: PropTypes.bool,
  error: PropTypes.string,
  onChange: PropTypes.func,
  searchProps: PropTypes.shape({
    disabled: PropTypes.bool.isRequired,
  }),
  title: PropTypes.string.isRequired,
  unlock: PropTypes.func,
  validateBlock: PropTypes.func,
};

export default connect(SignatureBlock);
