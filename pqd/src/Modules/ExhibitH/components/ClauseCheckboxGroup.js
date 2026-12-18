import { makeStyles } from 'tss-react/mui';
import ClauseLabel from './ClauseLabel';
import { List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import factCheck from '../../../images/fact-check.svg';

// TODO jss-to-tss-react codemod: Unable to handle style definition reliably. ArrowFunctionExpression in CSS prop.
const useStyles = makeStyles()((theme) => ({
  clauseCheckbox: {
    cursor: 'pointer',
    border: '1px solid black',
    borderRadius: theme.spacing(0.75),
    padding: '2px',
    marginBottom: `${theme.spacing(1)} !important`,
    marginLeft: 0,
    marginRight: 0,
    width: '100%',
    '&:hover': ({ disabled }) => ({
      backgroundColor: disabled ? theme.palette.light : theme.palette.gray[50],
    }),
  },
  customListItemIcon: {
    minWidth: '30px',
    marginLeft: '10px'
  }
}));

function ClauseCheckboxGroup(props) {
  const { clauseOptions, disabled } = props;
  const { classes } = useStyles({ disabled });

  return (
    <List
      name='clauses'
      disabled={true}
    >
      {clauseOptions.map((clause, i) =>
        <ListItem key={i} className={classes.clauseCheckbox} >
          <ListItemIcon className={`${classes.customListItemIcon}`}>
            <img src={factCheck} />
          </ListItemIcon>
          <ListItemText style={{ marginLeft: '10px' }}>
            <ClauseLabel clauses={clause} key={clause.id} />
          </ListItemText>
        </ListItem>
      )}
    </List>
  );
}

export default ClauseCheckboxGroup;
