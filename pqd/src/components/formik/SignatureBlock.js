import React from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import isEmpty from 'lodash.isempty';

import { Card, CardHeader, CardContent } from '@mui/material';
import { useTheme, withStyles } from '@mui/styles';
import { connect, getIn } from 'formik';

import Button from '../controls/Button';
import UserSearch from './UserSearch';
import UserSelect from './UserSelect';
import { AuthAPI } from 'lanl-weblogin-oauth2';
import FAIcon from '../../images/icons';

const pastTense = {
  Approve: 'Approved',
  Sign: 'Signed',
  Submit: 'Submitted',
};

/**
 * Displays the buttons or the current status of a signature block
 * @param {[any]} props id, type, status, and date of the signature block
 */
function UserSignature(props) {
  const {
    disabled,
    buttonText = 'Sign',
    onClick,
    valid,
    value
  } = props;

  const theme = useTheme();
  const { user, date, status } = value;

  // if no user assigned, don't display anything
  if (user !== undefined) {
    // show buttons if no signature has been provided, otherwise display the
    // status and date of the signature
    if (status === 'assigned' && !disabled) {
      return (
        <Button
          disabled={!valid || disabled}
          onClick={onClick}
          style={{
            backgroundColor: valid ? theme.palette.success.main : 'rgb(171, 197, 177)',
            color: 'white',
          }}
          type='submit'
          value='approved'
          variant='contained'
        >
          {buttonText}
        </Button>
      );
    }

    if (status === 'approved') {
      return (
        <div style={{
          fontWeight: 400,
          marinTop: '2em'
        }}>
          {pastTense[buttonText]}: {moment(date).format('lll')}
        </div>
      );
    }
  }

  return null;
};

UserSignature.propTypes = {
  date: PropTypes.string,
  onClick: PropTypes.func,
  status: PropTypes.string,
  user: PropTypes.object,
  valid: PropTypes.bool,
};

const styles = (theme) => ({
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
    backgroundColor: theme.palette.dark,
    borderRadius: '4px 4px 0 0',
    padding: '8px 16px',
  },
  headerText: {
    color: theme.palette.light,
  },
  root: {
    overflow: 'inherit',
  },
});

/**
 * A place a user can be assigned to be required to sign off on a section of the NCR
 * @extends React
 */
class SignatureBlock extends React.Component {
  constructor(props) {
    super(props);

    // the blank state
    this.state = {
      user: undefined,
    };

    // component properties
    this.id = props.id;
    this.title = props.title || 'Signature Block';

    // get the header color from the theme
    this.headerColor = {
      green: props.theme.palette.success.main,
      blue: props.theme.palette.info.main,
      pink: props.theme.palette.pink[700],
    }[props.variant] || props.theme.palette.dark;
  }

  componentDidUpdate() {
    // console.log(`SignatureBlock (${this.props.id})`, this.state);
    if (this.state.submittedReassign && !this.props.formik.isSubmitting) {
      this.setState({ submittedReassign: false });
    }
  }

  /**
   * Submits the signature via ajax and returns the result
   * @param  {[Object]} event Javascript onSubmit event that triggered this function
   * @return {[boolean]} whether or not the signature went through
   */
  handleSubmit = (event) => {
    const {
      formik: {
        setFieldValue,
        submitForm,
        values,
        validateForm,
      },
      name,
      value,
    } = this.props;

    // stash the old signature value
    const stashedValue = { ...getIn(values, name) };

    // add the date to the current form_data
    setFieldValue(name, {
      ...stashedValue,
      user: value.user,
      date: moment(),
      status: 'approved',
    }, false);

    // if the submission fails, revert the signature value
    validateForm()
      .then((errors) => {
        if (!isEmpty(errors)) {
          // revert to previous signature value
          setFieldValue(name, stashedValue, false);
        } else {
          submitForm();
        }

        this.setState({ reassign: false });
      });
  };

  onReassign = () => {
    this.props.onReassign();
    this.setState({ reassign: true });
  };

  render() {
    const {
      buttonText,
      children,
      classes,
      formik,
      label,
      name,
      theme,
      value,
      searchProps,
      userField,
      unlock,
      validate,
      onEdit = unlock,
      canEdit,
      onReassign,
      canReassign,
      title,
    } = this.props;

    const { reassign, submittedReassign } = this.state;

    return (
      <Card className={classes.card} classes={{ root: classes.root }}>
        <CardHeader
          action={
            <>
              {canEdit && onEdit &&
                <Button
                  variant='text'
                  className={classes.edit}
                  onClick={onEdit}
                >
                  <FAIcon icon='edit' left />
                  Edit
                </Button>
              }
              {canReassign && onReassign &&
                <Button
                  variant='text'
                  className={classes.edit}
                  onClick={this.onReassign}
                >
                  <FAIcon icon='edit' left />
                  Re-Assign
                </Button>
              }
            </>
          }
          classes={{ action: classes.action }}
          className={classes.header}
          title={title}
          titleTypographyProps={{
            variant: 'h6',
            className: classes.headerText,
          }}
          style={{
            backgroundColor: this.headerColor,
          }}
        />
        <CardContent>
          {userField === 'select' ? (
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
                date: moment().format('lll'),
              })}
              touchedName={name}
              user={value?.user}
              {...searchProps}
            />
          )}

          {(reassign || (submittedReassign && formik.isSubmitting)) &&
            <Button
              disabled={!value?.user?.z_number || formik.isSubmitting}
              style={{
                backgroundColor: value?.user?.z_number && !formik.isSubmitting ? '#28a745' : 'rgb(171, 197, 177)',
                color: 'white',
              }}
              onClick={() => {
                formik.submitForm();
                this.setState({
                  reassign: false,
                  submittedReassign: true,
                });
              }}
              type='submit'
              value='approved'
              variant='contained'
            >
              Submit {formik.isSubmitting && <FAIcon icon='circle-notch' right spin />}
            </Button>
          }

          { // any additional fields you want filled out before signing and the button
            value && ['assigned', 'approved'].includes(value.status) && searchProps.disabled
              ? AuthAPI.user.z_number === value.user?.z_number || value.status === 'approved'
                ? (
                  <>
                    {children}

                    <UserSignature
                      buttonText={buttonText}
                      onClick={this.handleSubmit}
                      valid={validate ? validate() : true}
                      value={value}
                      theme={theme}
                    />
                  </>
                ) : (
                  <div>
                    <FAIcon icon='info-circle' left />
                    {value.user.name === '' ? 'Waiting for approval to complete this section.' : `Waiting for ${value.user.name} to complete this section.`}
                  </div>
                )
              : null
          }
        </CardContent>
      </Card>
    );
  }
}

SignatureBlock.propTypes = {
  buttonText: PropTypes.oneOf(['Approve', 'Submit', 'Sign']),
  children: PropTypes.any,
  color: PropTypes.string,
  initialValues: PropTypes.object,
  disabled: PropTypes.bool,
  error: PropTypes.string,
  id: PropTypes.string,
  onChange: PropTypes.func,
  searchProps: PropTypes.shape({
    disabled: PropTypes.bool.isRequired,
  }),
  title: PropTypes.string.isRequired,
  unlock: PropTypes.func,
  validate: PropTypes.func,
};

export default connect(withStyles(styles, { withTheme: true })(SignatureBlock));
