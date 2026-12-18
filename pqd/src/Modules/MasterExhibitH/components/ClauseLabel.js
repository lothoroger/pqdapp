import { makeStyles } from 'tss-react/mui';
import FAIcon from '../../../images/icons';
import { useState } from 'react';

const useStyles = makeStyles()((theme) => ({
  grow: {
    flexGrow: 1,
  },
  help_text: {
    fontSize: '0.4rem',
    color: theme.palette.text.light,
  },
  title_text: {
    fontSize: '0.2rem',
    color: theme.palette.text.light,
  },
  end: {
    whiteSpace: 'nowrap',
  },
  bottomSpace: {
    marginBottom: theme.spacing(),
    fontSize: '0.2rem'
  },
  wideFlex: {
    display: 'flex',
    justifyContent: 'space-between',
    width: '100%',
  },
}));

/**
 * Builds a checkbox label out of a crit
 */
export default function CriteriaLabel(props) {
  const { clauses } = props;
  const { classes, cx } = useStyles();
  const [open, setOpen] = useState(false);

  return <>
    <div
      onClick={() => setOpen(!open)}
      className={cx(classes.bottomSpace && classes.wideFlex)}
    >
      <strong>{clauses.qc}</strong>
    </div>
    <div style={{ fontSize: '0.6rem' }}>
      {clauses.title}
    </div>
    {clauses.help_text && (
      <div className={classes.help}>
        <FAIcon icon='question-circle' left />
        {clauses.help_text}
      </div>
    )}
  </>;
}
