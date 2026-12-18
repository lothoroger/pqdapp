import { isEmpty } from 'lodash';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  errorMessage: {
    color: theme.palette.error.main,
    fontWeight: 'bold',
    marginTop: theme.spacing(2),
    marginLeft: theme.spacing(3),
    textAlign: 'center',
  }
}));





function InvalidFormMessage(props) {
  const { errors } = props;
  const { classes } = useStyles();

  return !isEmpty(errors) && (
    <div className={classes.errorMessage}>
      Missing form data. Please correct the sections in red above.
    </div>
  );
}

export default InvalidFormMessage;
