import PropTypes from 'prop-types';
import { Card, CardActions, CardHeader, CardContent, Table } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  paper: {
    marginBottom: theme.spacing(2),
    overflowX: 'auto'
  },
  table: {
    '& thead th': {
      backgroundColor: theme.palette.dark,
      color: theme.palette.light,
    },
    // This is for a striped table
    '& tbody tr:nth-of-type(2n) td': {
      backgroundColor: theme.palette.light,
    },
    '& tbody tr:last-child td': {
      borderBottom: 0,
    },
  },
  cardContent: {
    padding: 0,
    '&:last-child': {
      paddingBottom: 0,
    },
  },
  cardActions: {
    padding: theme.spacing(2),
    justifyContent: 'flex-end',
  },
}));

function CustomTable(props) {
  const { avatar, children, footer, header } = props;
  let { actions } = props;
  const { classes } = {
    ...useStyles(),
    ...props.classes,
  };

  if (!actions && footer) {
    actions = footer;
  }

  return (
    <Card className={classes.paper}>
      {header &&
        <CardHeader
          avatar={avatar}
          title={typeof header === 'function' ? header() : header}
          titleTypographyProps={{ variant: 'h5' }}
        />
      }
      <CardContent className={classes.cardContent}>
        <Table className={classes.table}>
          {children}
        </Table>
      </CardContent>
      {actions &&
        <CardActions className={classes.cardActions}>
          {typeof actions === 'function' ? actions() : actions}
        </CardActions>
      }
    </Card>
  );
}

CustomTable.propTypes = {
  classes: PropTypes.object,
  children: PropTypes.any,
  header: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.string,
  ]),
  footer: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.string,
  ]),
  actions: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.string,
  ]),
};

export default CustomTable;
