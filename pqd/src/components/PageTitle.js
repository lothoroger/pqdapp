import PropTypes from 'prop-types';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  container: {
    marginBottom: theme.spacing(2),
  },
  title: {
    fontWeight: 'bold',
  },
}));

function PageTitle(props) {
  const { title, rightSide, ...rest } = props;
  const { classes } = useStyles();

  return (
    <Grid container justifyContent='space-between' alignItems='flex-end' className={classes.container}>
      <Grid item>
        <Typography variant='h5' color='primary' className={classes.title} {...rest}>
          {title}
        </Typography>
      </Grid>
      {rightSide &&
        <Grid item>
          {rightSide}
        </Grid>
      }
    </Grid>
  );
}

PageTitle.propTypes = {
  rightSide: PropTypes.any,
  title: PropTypes.any.isRequired,
  pageTitle: PropTypes.string,
};

export default PageTitle;
