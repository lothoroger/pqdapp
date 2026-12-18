import PropTypes from 'prop-types';
import Paper from '@mui/material/Paper';
import { Redirect } from 'react-router-dom';

import { Page } from './layouts';
import { Button } from '../components/controls';

function Err(props) {
  const message = props.location.message || props.message;

  if (message) {
    return (
      <Page>
        <Paper type='danger' headerStyle='top-only'>
          <div>{message}</div>
          <Button href='/' variant='contained' color='primary'>
            Go Home
          </Button>
        </Paper>
      </Page>
    );
  } else {
    return <Redirect to='/' />;
  }
}

Err.propTypes = {
  location: PropTypes.object,
  message: PropTypes.string,
};

Err.defaultProps = {
  message: 'An Unknown error has occurred',
};

export default Err;
