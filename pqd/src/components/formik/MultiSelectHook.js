import PropTypes from 'prop-types';
import { useAutocomplete } from '@mui/base/useAutocomplete';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { makeStyles } from 'tss-react/mui';
import { autocompleteClasses } from '@mui/material/Autocomplete';
import { useFormikContext, connect, getIn } from 'formik';
import CustomErrorMessage from './ErrorMessage';

const useStyles = makeStyles()((theme) => ({
  root: {
    color:
      theme.palette.mode === 'dark'
        ? 'rgba(255,255,255,0.65)'
        : 'rgba(0,0,0,.85)',
    fontSize: '14px',
  },
  label: {
    padding: '0 0 4px',
    lineHeight: 1.5,
    display: 'block',
  },
  inputWrapper: {
    border: `1px solid ${theme.palette.mode === 'dark' ? '#434343' : '#d9d9d9'
      }`,
    backgroundColor: theme.palette.mode === 'dark' ? '#141414' : '#fff',
    borderRadius: '4px',
    padding: '1px',
    display: 'flex',
    flexWrap: 'wrap',
    minHeight: '6rem',
    height: 'flex',
    '&:hover': {
      borderColor: theme.palette.mode === 'dark' ? '#177ddc' : '#40a9ff',
    },
    '&.focused': {
      borderColor: theme.palette.mode === 'dark' ? '#177ddc' : '#40a9ff',
      boxShadow: '0 0 0 2px rgba(24, 144, 255, 0.2)',
    },
    '& input': {
      backgroundColor: theme.palette.mode === 'dark' ? '#141414' : '#fff',
      color:
        theme.palette.mode === 'dark'
          ? 'rgba(255,255,255,0.65)'
          : 'rgba(0,0,0,.85)',
      height: '30px',
      boxSizing: 'border-box',
      padding: '4px 6px',
      width: '0',
      minWidth: '30px',
      flexGrow: 1,
      border: 0,
      margin: 0,
      outline: 0,
    },
  },
  containerError: {
    border: '2px solid #dc3545',
    borderRadius: 4,
    padding: '4px',
  },
  tag: {
    display: 'flex',
    alignItems: 'center',
    height: '24px',
    margin: '2px',
    lineHeight: '22px',
    backgroundColor:
      theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : '#fafafa',
    border: `1px solid ${theme.palette.mode === 'dark' ? '#303030' : '#e8e8e8'
      }`,
    borderRadius: '2px',
    boxSizing: 'content-box',
    padding: '0 4px 0 10px',
    outline: 0,
    overflow: 'hidden',
    '&:focus': {
      borderColor: theme.palette.mode === 'dark' ? '#177ddc' : '#40a9ff',
      backgroundColor: theme.palette.mode === 'dark' ? '#003b57' : '#e6f7ff',
    },
    '& span': {
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      textOverflow: 'ellipsis',
    },
    '& svg': {
      fontSize: '12px',
      cursor: 'pointer',
      padding: '4px',
    },
  },
  listbox: {
    width: '300px',
    margin: '2px 0 0',
    padding: 0,
    position: 'absolute',
    listStyle: 'none',
    backgroundColor: theme.palette.mode === 'dark' ? '#141414' : '#fff',
    overflow: 'auto',
    maxHeight: '250px',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
    zIndex: 1,
    '& li': {
      padding: '5px 12px',
      display: 'flex',
      '& span': {
        flexGrow: 1,
      },
      '& svg': {
        color: 'transparent',
      },
    },
    '& li[aria-selected="true"]': {
      backgroundColor: theme.palette.mode === 'dark' ? '#2b2b2b' : '#fafafa',
      fontWeight: 600,
      '& svg': {
        color: '#1890ff',
      },
    },
    [`& li.${autocompleteClasses.focused}`]: {
      backgroundColor: theme.palette.mode === 'dark' ? '#003b57' : '#e6f7ff',
      cursor: 'pointer',
      '& svg': {
        color: 'currentColor',
      },
    },
  },
}));

function Tag(props) {
  const { label, onDelete, disabled, ...other } = props;
  const { classes } = useStyles();
  return (
    <div className={classes.tag} {...other}>
      <span>{label}</span>
      {!disabled && <CloseIcon onClick={onDelete} />}
    </div>
  );
}

Tag.propTypes = {
  label: PropTypes.string.isRequired,
  onDelete: PropTypes.func.isRequired,
};

function MultiSelectHook({
  label,
  name,
  options,
  disabled,
  defaultValue,
  formik,
}) {
  const { classes, cx } = useStyles();
  const { setFieldValue } = useFormikContext();
  const hasError =
    !!getIn(formik.errors, name) && !!getIn(formik.touched, name);
  const {
    getRootProps,
    getInputLabelProps,
    getInputProps,
    getTagProps,
    getListboxProps,
    getOptionProps,
    groupedOptions,
    value,
    focused,
    setAnchorEl,
  } = useAutocomplete({
    id: 'customized-hook-demo',
    defaultValue,
    multiple: true,
    onChange: (event, newValue) => {
      setFieldValue(name, newValue);
    },
    options,
    getOptionLabel: (option) => option.label,
    disabled,
  });

  return (
    <>
      <div
        className={cx(classes.root, hasError && classes.containerError)}
        {...getRootProps()}
      >
        <label className={classes.label} {...getInputLabelProps()}>
          {label}
        </label>
        <div
          ref={setAnchorEl}
          className={cx(classes.inputWrapper, { focused })}
        >
          {value.map((option, index) => (
            <Tag
              label={option.label}
              key={option.label}
              {...getTagProps({ index })}
              disabled={disabled}
            />
          ))}
          <input
            {...getInputProps()}
            placeholder={
              value.length === 0 ? 'Multi-select search box' : ''
            }
          />
        </div>
        {groupedOptions.length > 0 ? (
          <ul className={classes.listbox} {...getListboxProps()}>
            {groupedOptions.map((option, index) => (
              <li key={option} {...getOptionProps({ option, index })}>
                <span>{option.label}</span>
                <CheckIcon fontSize="small" />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <CustomErrorMessage name={name} />
    </>
  );
}

export default connect(MultiSelectHook);
