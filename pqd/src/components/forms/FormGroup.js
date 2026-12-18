import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  formGroup: {
    marginBottom: theme.spacing(3),
  },
}));

/**
 *  A Styled div for wrapping form elements
 * @param {*} props
 */
export default function FormGroup(props) {
  const { children, style } = props;
  const { classes } = useStyles();

  return (
    <div className={classes.formGroup} style={style}>
      {children}
    </div>
  );
}
