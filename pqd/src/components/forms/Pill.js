import PropTypes from 'prop-types';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  pill: {
    border: '1px solid',
    borderColor: '#ced4da',
    borderRadius: '4px',
    display: 'inline-block',
    width: 'auto',
  },
  label: {
    backgroundColor: '#ced4da',
    borderRadius: '4px 0 0 4px',
    color: '#343a40',
    display: 'inline-block',
    padding: `${theme.spacing(0.5)} ${theme.spacing()}`,
  },
  value: {
    borderRadius: '4px 0 0 4px',
    display: 'inline-block',
    padding: `${theme.spacing(0.5)} ${theme.spacing()}`,
  }
}));

function Pill(props) {
  const { name, label, value, withInput } = props;
  const { classes } = useStyles();

  return (
    <div className={classes.pill}>
      <div className={classes.label}>{label}</div>
      <div className={classes.value}>{value}</div>
      {withInput &&
        <input name={name || label} value={value} hidden readOnly />
      }
    </div>
  );
}

Pill.propTypes = {
  color: PropTypes.string,
  label: PropTypes.string,
  name: PropTypes.string,
  value: PropTypes.string,
};

export default Pill;
