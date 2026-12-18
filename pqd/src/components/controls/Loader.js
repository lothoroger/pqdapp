import { makeStyles } from 'tss-react/mui';
import FAIcon from '../../images/icons';

const useStyles = makeStyles()((theme) => ({
  loader: {
    margin: '0 auto',
    maxWidth: 'fit-content',
  },
}));

function Loader(props) {
  const { classes } = useStyles();

  return (
    <div className={classes.loader}>
      <FAIcon icon='circle-notch' spin size='4x' {...props} />
    </div>
  );
}

export default Loader;
