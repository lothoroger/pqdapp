import { makeStyles } from 'tss-react/mui';
import { ButtonBase } from '@mui/material';

const useStyles = makeStyles()((theme) => ({
  go: {
    fontWeight: 'bold',
    color: theme.palette.light,
    background: theme.palette.primary.main,
    padding: '12px 20px',
    marginLeft: -12,
    marginRight: -13,
    borderRadius: '0px 4px 4px 0px',
  }
}));

function GoButton(props) {
  const { classes } = useStyles();

  return (
    <ButtonBase
      className={classes.go}
      onClick={props.onClick}
      variant='text'
    >
      Go
    </ButtonBase>
  );
}

export default GoButton;
