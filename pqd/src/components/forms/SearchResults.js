import PropTypes from 'prop-types';
import isEmpty from 'lodash.isempty';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  item: {
    color: 'black',
    cursor: 'pointer',
    padding: '10px 5px',
    '&:hover': {
      backgroundColor: '#007bff',
      color: '#f8f9fa',
    },
    '&:first-of-type': {
      borderRadius: '4px 4px 0 0',
    },
    '&:last-of-type': {
      borderRadius: '0 0 4px 4px',
    },
    focused: {
      backgroundColor: '#007BFF',
      color: '#f8f9fa',
    },
  },
  results: {
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
    boxShadow: '0 2px 5px 0 rgba(0,0,0,.16), 0 2px 10px 0 rgba(0,0,0,.12)',
    marginTop: '8px',
    maxHeight: '500px',
    overflowY: 'auto',
    position: 'absolute',
    width: '100%',
    zIndex: 100,
  },
  focused: {
    backgroundColor: '#007BFF',
    color: '#f8f9fa',
  },
}));

/**
 * Displays the results of a search, the search error, or a loading spinner
 * @param {[type]} results [description]
 * @param {[type]} error   [description]
 */
function SearchResults(props) {
  const {
    error,
    focused,
    formatItem,
    loading,
    onClick,
    results,
  } = props;

  const { classes, cx } = useStyles();

  // display a loding icon
  if (loading) {
    return (
      <div className={classes.results}>
        <div className={classes.item}>
          Searching...
        </div>
      </div>
    );
  }

  // display an error
  if (error) {
    return (
      <div className={classes.results}>
        <div className={classes.item}>
          {error}
        </div>
      </div>
    );
  }

  // use onMouseDown so it fires before onBlur which hides the results
  if (Array.isArray(results) && !isEmpty(results)) {
    return (
      <div className={classes.results}>

        {results.map((item, i) => (
          <div
            key={i}
            className={cx(classes.item, i === focused && classes.focused)}
            onMouseDown={() => onClick(item)}
          >
            {formatItem(item)}
          </div>
        ))}
      </div>
    );
  }

  return null;
}

SearchResults.propTypes = {
  error: PropTypes.string,
  focused: PropTypes.number,
  formatItem: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  onClick: PropTypes.func.isRequired,
  results: PropTypes.any.isRequired,
};

export default SearchResults;
