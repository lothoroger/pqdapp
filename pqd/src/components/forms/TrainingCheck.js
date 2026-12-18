import { Component } from 'react';
import Grid from '@mui/material/Grid';
import { withTheme } from '@mui/styles';

import FAIcon from '../../images/icons';
import Snackbar from '../Snackbar';

import UserAPI from '../../api/UserAPI';

class TrainingCheck extends Component {
  constructor(props) {
    super(props);

    this.state = {
      loading: false
    };
  }

  checkCurricula = async (z_number, curricula) => {
    const { onChange } = this.props;

    // check the required training
    this.setState({ loading: true, z_number });

    const { data, error } = await UserAPI.trainingCheck(z_number, curricula);

    if (error) {
      console.log(error);
      this.setValue(false);
      return this.setState({ errorMsg: error });
    }

    if (onChange) {
      onChange(data === 'OK');
    }

    this.setState({ loading: false });
  };

  componentDidMount() {
    this.checkCurricula(this.props.z_number, this.props.curricula);
  }

  componentDidUpdate(prevProps) {
    const {
      bypass,
      curricula,
      value,
      z_number
    } = this.props;

    if (z_number !== this.state.z_number) {
      this.checkCurricula(z_number, curricula);
    }

    // admins can bypass this check
    if (bypass && value !== true) {
      this.setValue(true);
    }
  }

  render() {
    const { theme, value, z_number } = this.props;

    if (!z_number) {
      return (
        <div>Please enter a candidate to check training requirements</div>
      );
    }

    const map = {
      loading: {
        icon: <FAIcon icon='circle-notch' spin size='lg' />,
        message: 'Checking training requirements...',
      },
      success: {
        icon: <FAIcon icon='check' color={theme.palette.success.main} size='2x' />,
        message: 'All Required training complete!',
      },
      fail: {
        icon: <FAIcon icon='times' color={theme.palette.error.dark} size='2x' />,
        message: 'Required training has not been completed by the candidate!',
      },
      error: {
        icon: <FAIcon icon='info-circle' color={theme.palette.error.dark} size='2x' />,
        message: 'An error occured while checking the training status of the candidate.  Please try again later.',
      }
    };

    let state = 'loading';
    // these explicit checks allow for the default state to be 'loading'
    // while the field value is 'undefined'
    if (this.state.errorMsg) {
      state = 'error';
    } else if (value === true) {
      state = 'success';
    } else if (value === false) {
      state = 'fail';
    }

    return (
      <>
        <Snackbar
          onClose={() => this.setState({ errorMsg: undefined })}
          message={this.state.errorMsg}
          variant='error'
        />
        <Grid container spacing={2} alignItems='center'>
          <Grid item>{map[state].icon}</Grid>
          <Grid item style={{ fontSize: '1.2em' }}>{map[state].message}</Grid>
        </Grid>
      </>
    );
  }
}

export default withTheme(TrainingCheck);
