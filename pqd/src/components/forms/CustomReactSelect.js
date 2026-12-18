import ReactSelect from 'react-select';
import { makeStyles } from 'tss-react/mui';

import FAIcon from '../../images/icons';

let reactSelectStyles;
const useStyles = makeStyles()((theme) => {
  // react select styles built here so we have access to the theme
  reactSelectStyles = {
    control: (provided, state) => ({
      ...provided,
      backgroundColor: state.isDisabled ? theme.palette.disabled : 'white',
      borderColor: state.isFocused
        ? theme.palette.secondary.main
        : state.isDisabled
          ? '#a6a6a6'
          : 'rgb(206,212,218)',
      color: theme.palette.text.main,
      '&:hover': {
        borderColor: state.isFocused ? '' : 'black',
      },
    }),
    dropdownIndicator: (provided) => ({
      ...provided,
      color: theme.palette.text.main,
    }),
    groupHeading: (provided) => ({
      ...provided,
      color: theme.palette.text.dark,
      fontWeight: 'bold',
    }),
    indicatorSeparator: (provided) => ({
      ...provided,
      backgroundColor: 'rgb(206,212,218)',
    }),
    loadingIndicator: (provided) => ({
      ...provided,
      color: theme.palette.text.main,
    }),
    placeholder: (provided) => ({
      ...provided,
      color: 'rgb(171 178 181)',
    }),
    valueContainer: (provided) => ({
      ...provided,
      paddingBottom: '1px',
      paddingTop: '1px',
    }),
    singleValue: (provided) => ({
      ...provided,
      color: theme.palette.text.main,
      fontSize: '1rem',
      fontFamily: '"Roboto", "Helvetica", "Arial", "sans-serif"',
      fontWeight: 400,
      lineHeight: '1.1876em',
      letterSpacing: '0.00938em',
    }),
  };

  // error border styles
  return {
    error: {
      border: '2px solid',
      borderColor: theme.palette.error.main,
      borderRadius: 4,
    },
  };
});

// custom loading indicator
const LoadingIndicator = () => <FAIcon icon="circle-notch" spin left />;

function CustomReactSelect(props) {
  const { hasError, ...rest } = props;
  const { classes, cx } = useStyles();

  return (
    <div className={cx(hasError && classes.error)}>
      <ReactSelect
        components={{ LoadingIndicator }}
        styles={reactSelectStyles}
        {...rest}
      />
    </div>
  );
}

export default CustomReactSelect;
