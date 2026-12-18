import FormControlLabel from '@mui/material/FormControlLabel';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles({ name: 'MuiFormControlLabel' })((theme) => ({
  label: {
    '&.Mui-disabled': {
      color: theme.palette.text.main,
    },
  },
}));

function CustomFormControlLabel(props) {
  const { children, ...rest } = props;
  const { classes } = useStyles(props, {
    props: props
  });

  return (
    <FormControlLabel
      classes={{ root: classes.root }}
      {...rest}
    />
  );
}

export default CustomFormControlLabel;
