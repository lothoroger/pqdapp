import Card from '@mui/material/Card';
import { makeStyles } from '@mui/styles';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import FAIcon from '../../../images/icons';

const useStyles = makeStyles((theme) => ({
  root: {
    width: 20,
  },
  actionArea: {
    height: '100%',
  },
  card: {
    maxWidth: 300,
    height: '100%',
  },
  grow: {
    flexGrow: 1,
  },
  iconContainer: (props) => {
    return {
      display: 'flex',
      justifyContent: 'center',
      padding: '16px',
      fontSize: '4rem',
      backgroundColor: props.backgroundColor,
      '&:hover': {
        fontSize: '5rem',
        'transition-duration': '400ms',
        padding: '8px',
        color: '#C5FAFF',
      }
    };
  }
}));

export default function ImgMediaCard(props) {
  const {
    description,
    icon,
    title,
    topath,
    backgroundColor,
  } = props;
  const classes = useStyles({ backgroundColor });

  function IconContainer() {
    return (
      <div className={classes.iconContainer}>
        <FAIcon icon={icon} />
      </div>
    );
  }
  return (
    <Card className={classes.card} >
      <CardActionArea href={topath} className={classes.actionArea}>
        <CardMedia
          component={IconContainer}
          height="200"
        />
        <CardContent>
          <Typography gutterBottom variant="h5" component="h2">
            {title}
          </Typography>
          <Typography variant="body2" color="textSecondary" component="p">
            {description}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
