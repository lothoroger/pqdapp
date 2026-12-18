import React from 'react';
import PropTypes from 'prop-types';
import isEmpty from 'lodash.isempty';
import debounce from 'lodash.debounce';
import { withStyles } from 'tss-react/mui';

import FAIcon from '../../images/icons';
import CustomOutlinedTextField from './CustomOutlinedTextField';
import SearchResults from './SearchResults';
import GoButton from './GoButton';
import { ArrowDropDown } from '@mui/icons-material';
import { Menu, MenuItem } from '@mui/material';
import { IS_TSME } from '../../utils/helpers';

const styles = (theme) => ({
  searchContainer: {
    display: 'flex',
    position: 'relative',
    width: '100%',
    maxWidth: '600px',
  },
  inputContainer: {
    flexGrow: 1,
  },
  iconContainer: {
    cursor: 'pointer',
    color: theme.palette.primary.main,
    display: 'flex',
    alignItems: 'center',
  },
});

/**
 * A textfield used to search for results in the system
 * @param {[any]} props status, value, and current search results to display as
 *   well as onChange for updating the value of the text field and displayed results,
 *   onClick for selecting an item from the results list, and onBlur for hiding
 *   the results list on loss of focus on the text field
 */
class SearchField extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      anchorEl: null,
      focused: -1,
      isFocused: false,
      loading: false,
      location: props.location,
      searchError: undefined,
      searchResults: [],
      searchOptionsRef: props.searchOptionsRef,
      searchOptions: props.searchOptions,
      value: props.value,
    };

    this.search = debounce(this.search, 250);
  }

  componentDidUpdate() {
    if (this.props.value && this.props.value !== this.state.value) {
      this.setState({ value: this.props.value });
    }
  }

  /**
   * Hides the results when the search text field looses focus
   */
  handleBlur = () => {
    // if one result, select it, otherwise just clear everything
    if (this.state.searchResults.length === 1) {
      this.selectResult(this.state.searchResults[0]);
    } else {
      this.setState({
        isFocused: false,
        loading: false,
        searchError: undefined,
        searchResults: [],
      });
    }
  };

  /**
   * Fetches results data from the api using the parameter value as
   * the keyword then displays the results
   * @param  {[String]} value The keyword to search LDAP on
   */
  async search(value) {
    const { searchFunction, beforeSearch } = this.props;

    // run the before search hook if one exists
    if (beforeSearch) {
      beforeSearch(value);
    }

    // preprocess the value, strip any non-alpha/non-white space characters
    const clean_value = value.replace("/[^a-zA-Z-'. ]/", '');

    // call the supplied function to get data
    let results = await searchFunction(clean_value);
    let errors = [];
    if (this.state.searchOptionsRef?.current === 'All') {
      errors = results.filter((result) => result?.error).map((result) => result.error);
      results = results.filter((results) => !results.error).map((result) => result?.data).flat();
    }
    // Form 2033 users do not have access to ExH/Accept plan
    // Thus should only error out if its a single app search (results.error)
    // OR if the errors.length is 3 and all apps errors out
    if (results.error || errors.length === 3) {
      errors = (
        <>
          <p>ACC: {errors[0]}</p>
          <p>EXH: {errors[1]}</p>
          <p>F2033: {errors[2]}</p>
        </>
      );
      console.log(results.error, errors);
      return this.setState({
        searchError: 'Permission Error' || errors,
        searchResults: [],
        loading: false,
      });
    }

    if (isEmpty(results?.data || results)) {
      return this.setState({
        searchError: 'No results found',
        searchResults: Array.isArray(results) ? results : results.data,
        loading: false,
      });
    }

    // update the value of the search field and display any results
    const state = {
      searchError: undefined,
      searchResults: Array.isArray(results) ? results : results.data,
      loading: false,
    };

    // focus the first result if there is only one
    if (results.data?.length === 1 || results.length === 1) {
      state.focused = 0;
    }

    this.setState(state);

    // if the field is not focused, select the first option
    if (!this.state.isFocused) {
      this.selectResult(this.state.searchResults[0]);
    }
  }

  /**
   * Does some search term validation then triggers the search function
   * @param  {[Object]} event Javascript onChange event that triggered this function
   */
  handleChange = (event) => {
    const { value } = event.target;

    // start asking ldap for data at 3 characters
    if (value.length >= 3) {
      this.setState({
        value,
        searchError: undefined,
        searchResults: [],
        loading: true,
      });

      // debounced search on the value
      this.search(value);
    }

    // update the value of the search field
    if (value.length < 3) {
      this.setState({
        value,
        searchResults: [],
        searchError: undefined,
      });
    } else {
      this.setState({ value });
    }

    if (this.props.onChange) {
      this.props.onChange(event);
    }
  };

  /**
   * Handle someone clicks the search button at the end of the field
   */
  handleHelperClick = () => {
    if (this.state.value && this.state.value.length >= 3) {
      this.setState({
        searchError: undefined,
        searchResults: [],
        loading: true,
      });

      // debounced search on the value
      this.search(this.state.value);
    } else {
      this.setState({
        searchError: 'Your search term must be at least 3 chracters long',
        searchResults: [],
      });
    }
  };

  /**
   * Sets the state to be focused
   * @param {obj} event The on focus event
   */
  handleFocus = (event) => {
    this.setState({ isFocused: true });
  };

  /**
   * Intercepts enter and arrow key presses to allow for keyboard navigation through the results
   * @param  {[type]} event [description]
   * @return {[type]}       [description]
   */
  handleKeyDown = (event, value, onGoButton) => {
    // Keyboard Key Codes https://keycode.info
    const ENTER = 13;
    const SPACE = 32;
    const ARROW_UP = 38;
    const ARROW_DOWN = 40;

    // event.preventDefault();
    const key = event.keyCode;
    let { focused } = this.state;
    const res_len = this.state.searchResults.length;

    if (key === ENTER || key === SPACE) {
      // TODO: may want to block this on a higher level, but works here
      // block form submitting by pressing enter
      if (key === ENTER && focused === -1) {
        event.preventDefault();
        if (onGoButton) {
          onGoButton(value);
        }
      }

      // if the focused number is in a valid range of the results, select the result
      if (res_len > 0 && focused > -1 && focused < res_len) {
        event.preventDefault();
        this.selectResult(this.state.searchResults[focused]);
      }
    } else if (key === ARROW_UP) {
      // move selection up
      focused -= 1;

      if (focused === -2) {
        focused = res_len - 1;
      }

      this.setState({ focused });
    } else if (key === ARROW_DOWN) {
      // move selection down
      focused += 1;

      if (focused === res_len + 1) {
        focused = 0;
      }

      this.setState({ focused });
    }
  };

  formatResult = (item) => {
    if (this.props.formatResult) {
      return this.props.formatResult(item);
    }

    return item;
  };

  selectResult = (item) => {
    this.setState({
      focused: -1,
      searchResults: [],
      value: item.name,
    });

    if (this.props.selectResult) {
      return this.props.selectResult(item);
    } else {
      return null;
    }
  };

  handleClick = (event) => {
    this.setState({ anchorEl: event.currentTarget });
  };

  handleClose = (event, searchOptions) => {
    this.setState({
      anchorEl: null,
    });
    const searchOptionsShortMap = {
      'Acceptance Plan': 'AccPlan',
      'Exhibit H': 'ExH',
      'Form 2033': 'F2033',
      All: 'All',
    };
    this.props.setSearchOptions(event.currentTarget.innerText
      ? searchOptionsShortMap[event.currentTarget.innerText]
      : searchOptions);
  };

  render() {
    const {
      beforeSearch,
      classes,
      disabled,
      error,
      formatResult,
      onGoButton,
      id,
      label,
      onChange,
      placeholder,
      reqConfig,
      searchFunction,
      selectResult,
      searchOptions,
      searchOptionsRef,
      location,
      ...rest
    } = this.props;

    const {
      loading,
      searchError,
      focused,
      searchResults,
      anchorEl = null,
      open = Boolean(anchorEl),
      value = '',
    } = this.state;

    return (
      <div className={classes.searchContainer}>
        <div className={classes.inputContainer}>
          <CustomOutlinedTextField
            disabled={disabled}
            hasError={!!error}
            id={id}
            label={label}
            onChange={this.handleChange}
            onBlur={this.handleBlur}
            onFocus={this.handleFocus}
            onKeyDown={(e) => this.handleKeyDown(e, value, onGoButton)}
            placeholder={placeholder || 'Search...'}
            value={value}
            startAdornment={
              loading
                ? <FAIcon icon='circle-notch' spin />
                : (<>
                  {searchOptionsRef
                    ? <div className={classes.iconContainer} >
                      <span onClick={this.handleClick}>
                        {searchOptions}
                        <ArrowDropDown sx={{ fontSize: 20 }} className={classes.icon} />
                      </span>
                      <Menu
                        open={open}
                        anchorEl={anchorEl}
                        onClose={(e) => this.handleClose(e, searchOptions)}
                        slotProps={{
                          list: {
                            'aria-labelledby': 'basic-button',
                          },
                        }}
                      >

                        <MenuItem
                          divider={true}
                          selected={searchOptions === 'All'}
                          onClick={(e) => this.handleClose(e, searchOptions)}
                        >All
                        </MenuItem>
                        {IS_TSME() && (
                          <>
                            <MenuItem
                              selected={searchOptions === 'Acceptance Plan'}
                              onClick={(e) => this.handleClose(e, searchOptions)}
                            >Acceptance Plan
                            </MenuItem>
                            <MenuItem
                              selected={searchOptions === 'Exhibit H'}
                              onClick={(e) => this.handleClose(e, searchOptions)}
                            >Exhibit H
                            </MenuItem>
                          </>
                        )}
                        <MenuItem
                          selected={searchOptions === 'Form 2033'}
                          onClick={(e) => this.handleClose(e, searchOptions)}
                        >Form 2033
                        </MenuItem>
                      </Menu>
                    </div>
                    : <FAIcon icon='search' />}
                </>
                  )
            }
            endAdornment={onGoButton && <GoButton onClick={() => onGoButton(value)} />}
            {...rest}
          />
          <SearchResults
            error={searchError}
            focused={focused}
            formatItem={this.formatResult}
            loading={loading}
            onClick={(item) => this.selectResult(item)}
            results={searchResults}
          />
        </div>
      </div>
    );
  }
}

SearchField.propTypes = {
  beforeSearch: PropTypes.func,
  disabled: PropTypes.bool,
  error: PropTypes.any,
  formatResult: PropTypes.func.isRequired,
  id: PropTypes.string,
  label: PropTypes.string,
  name: PropTypes.string,
  selectResult: PropTypes.func,
  searchFunction: PropTypes.func.isRequired,
};

export default withStyles(SearchField, styles);
