import PropTypes from 'prop-types';
import Snackbar from '../Snackbar';

function FormFeedback(props) {
  const { error, success } = props;

  return (
    <div className='form-feedback'>
      {!!error && <Snackbar variant='error' message={error} />}
      {!!success && <Snackbar variant='success' message={success} />}
    </div>
  );
}

FormFeedback.propTypes = {
  error: PropTypes.string,
  success: PropTypes.string,
};

export default FormFeedback;
