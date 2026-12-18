import Collapse from '@mui/material/Collapse';
import { useState } from 'react';
import { makeStyles } from 'tss-react/mui';

import Button from '../components/controls/Button';
import FAIcon from '../images/icons';

// TODO jss-to-tss-react codemod: Unable to handle style definition reliably. Unsupported arrow function syntax.
// Arrow function has body type of ConditionalExpression instead of ObjectExpression.
// TODO jss-to-tss-react codemod: Unable to handle style definition reliably. Unsupported arrow function syntax.
// Arrow function has parameter type of Identifier instead of ObjectPattern (for example `(props) => ({...})` instead of `({color}) => ({...})`).
// TODO jss-to-tss-react codemod: Unable to handle style definition reliably. Unsupported arrow function syntax.
// Arrow function has parameter type of Identifier instead of ObjectPattern (for example `(props) => ({...})` instead of `({color}) => ({...})`).
const styles = makeStyles()((theme) => ({
  button: (props) => props.open ? {
    color: theme.palette.error.dark,
    marginBottom: theme.spacing(1),
  } : {
    backgroundColor: '#fafafa',
    color: theme.palette.dark,
    '&:hover': {
      color: 'inherit',
      backgroundColor: theme.palette.gray[300],
    }
  },
  buttonContainer: (props) => ({
    backgroundColor: '#fafafa',
    marginBottom: props.open ? 0 : -theme.spacing(2),
    paddingRight: theme.spacing(),
    position: 'relative',
    width: 'fit-content',
  }),
  container: {
    marginBottom: theme.spacing(2),
  },
  content: (props) => ({
    borderColor: theme.palette.primary.main,
    borderWidth: `${props.open ? 2 : 1}px 0`,
    borderStyle: 'solid',
    paddingTop: props.open ? theme.spacing(2) : 0,
  })
}));

function Collapser(props) {
  const { buttonText, children } = props;
  const [open, setOpen] = useState(false);
  const { classes } = styles({ open });

  return (
    <div className={classes.container}>
      <div className={classes.buttonContainer}>
        <Button
          className={classes.button}
          onClick={() => setOpen(!open)}
          variant='text'
        >
          {open ? (
            <span><FAIcon icon='eye-slash' left /> Hide {buttonText}</span>
          ) : (
            <span><FAIcon icon='eye' left /> Show {buttonText}</span>
          )}
        </Button>
      </div>
      <div className={classes.content}>
        <Collapse in={open}>
          {children}
        </Collapse>
      </div>
    </div>
  );
}

export default Collapser;
