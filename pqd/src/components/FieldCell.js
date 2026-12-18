import PropTypes from 'prop-types';
import Cell from '@mui/material/TableCell';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  cellContainer: {
    padding: '0 !important',
    verticalAlign: 'top',
  },
  cellHeader: {
    padding: '8px 4px',
    backgroundColor: theme.palette.gray[50],
  },
  cellContent: {
    padding: '8px 4px',
    fontSize: '15px',
  },
  ol: {
    paddingLeft: theme.spacing(2)
  },
  ul: {
    paddingLeft: theme.spacing(2)
  },
}));

function FieldCell(props) {
  let { content, header, width, ...rest } = props;
  const { classes } = useStyles();

  // diside how to display the content
  if (typeof content === 'function') {
    content = content();
  } else if (typeof content === 'boolean') {
    content = content ? 'Yes' : 'No';
  } else if (content) {
    if (Array.isArray(content)) {
      content = (
        <ul className={classes.ul}>
          {content.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    } else if (typeof content === 'object') {
      content = Object.keys(content)
        .filter((key) => key !== '_id')
        .join(', ');
    }
  }

  return (
    <Cell
      colSpan={width}
      className={classes.cellContainer}
      style={{ paddingRight: 0 }}
      {...rest}
    >
      {header &&
        <div className={classes.cellHeader}>
          {typeof header === 'function' ? header() : header}
        </div>
      }
      {content &&
        <div className={classes.cellContent}>
          {content}
        </div>
      }
    </Cell>
  );
}

FieldCell.propTypes = {
  header: PropTypes.string,
  content: PropTypes.any,
  width: PropTypes.number,
};

export default FieldCell;
