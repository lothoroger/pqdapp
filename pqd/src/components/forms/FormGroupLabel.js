import Typography from '@mui/material/Typography';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  groupLabel: {
    // display: 'inline-block',
    marginBottom: theme.spacing(),
  },
}));

function FormGroupLabel(props) {
  const { id, label } = props;
  const { classes } = useStyles();

  if (!label) {
    return null;
  }

  return (
    <Typography
      className={classes.groupLabel}
      component='label'
      htmlFor={id}
      variant='body1'
    >
      {label}
    </Typography>
  );
}

export default FormGroupLabel;
