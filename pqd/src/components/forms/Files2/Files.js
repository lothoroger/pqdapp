import PropTypes from 'prop-types';
import Dropzone from 'react-dropzone';
import isEmpty from 'lodash.isempty';
import { makeStyles } from 'tss-react/mui';
import { useEffect, useState } from 'react';

import Snackbar from '../../Snackbar';
import FileList from './FileList';
import FAIcon from '../../../images/icons';

const useStyles = makeStyles()((theme) => ({
  dropZone: {
    border: `4px dashed ${theme.palette.gray[200]}`,
    borderRadius: 4,
    cursor: 'pointer',
    padding: theme.spacing(4),
    textAlign: 'center',
    '&:hover': {
      borderColor: theme.palette.secondary.light,
    }
  },
  dropZoneError: {
    borderColor: theme.palette.error.main,
  },
  spacingBottom: {
    marginBottom: theme.spacing(2),
  },
}));

function Files(props) {
  const {
    disabled,
    hasError,
    label,
    makeViewLink,
    name,
    onRemove,
    onChange,
    value = [],
  } = props;

  const { classes, cx } = useStyles();
  const [metaData, setMetaData] = useState(value);
  const [submitError, setSubmitError] = useState();
  const [uploads, setUploads] = useState([]);

  // sets the internal state variable if the prop changes
  useEffect(() => {
    setMetaData(value);
  }, [value]);

  /**
   * Handles the upload requests of attachments
   * @param {array} afiles A list of accepted files
   * @param {array} rfiles A list of rejected files
   */
  function handleDrop(afiles, rfiles) {
    if (!isEmpty(rfiles)) {
      setSubmitError('You can only upload: PDFs, Word Docs, Excel Sheets, and JPEGs');
      return;
    }

    // create a list of duplicate names
    if (!isEmpty(metaData)) {
      const currentFileNames = metaData.map((file) => file.name);
      const duplicates = afiles
        .filter((file) => currentFileNames.includes(file.name))
        .map((file) => file.name)
        .join(', ');

      // don't upload if there are duplicates files
      if (duplicates.length > 0) {
        setSubmitError(`Attachments must have unique names. These files have already been added: ${duplicates}.`);
        return;
      }
    }

    // parse metaData of files
    const aMetaData = afiles.map((f) => ({
      name: f.name,
      size: f.size,
    }));

    // combine the list of present and new files
    const allMetaData = [...metaData, ...aMetaData];

    // assume one file, but add all if there are multiples
    let allUploads = [...uploads, afiles];
    if (Array.isArray(afiles)) {
      allUploads = [...uploads, ...afiles];
    }

    // save changes
    setMetaData(allMetaData);
    setUploads(allUploads);

    // send changes to parent
    onChange(allMetaData, allUploads);
  }

  /**
   * Handles removing a file from the list
   */
  async function handleRemove(file) {
    // remove the file from the list
    metaData.splice(file.index, 1);
    const remainingUploads = uploads.filter((upload) => upload.name !== file.name);

    // delete the file off the server if it exists
    if (file._id) {
      onRemove(file.name);
    }

    // save changes
    setMetaData(metaData);
    setUploads(remainingUploads);

    // send changes to parent
    onChange(metaData, remainingUploads);
  }

  return <>
    <Snackbar
      onClose={() => setSubmitError(null)}
      message={submitError}
      variant='error'
    />
    {label && !(disabled && isEmpty(metaData)) &&
      <label htmlFor={name}>{label}</label>
    }
    {!disabled &&
      <div className={cx(!hasError && classes.spacingBottom)}>
        <Dropzone
          accept={['.pdf', '.xlsx', '.docx', '.jpg']}
          onDrop={handleDrop}
        >
          {({ getRootProps, getInputProps }) => (
            <div {...getRootProps()}>
              <input id={name} {...getInputProps()} />
              <div className={cx(classes.dropZone, hasError && classes.dropZoneError)}>
                <FAIcon icon='upload' /> Drop files here to begin upload or Click to Browse
              </div>
            </div>
          )}
        </Dropzone>
      </div>
    }
    <FileList
      files={metaData}
      makeViewLink={makeViewLink}
      readOnly={disabled}
      onRemove={handleRemove}
    />
  </>;
}

Files.propTypes = {
  disabled: PropTypes.bool,
  label: PropTypes.any,
  name: PropTypes.string.isRequired,
  makeViewLink: PropTypes.func.isRequired,
  onChange: PropTypes.func,
  onRemove: PropTypes.func,
};

export default Files;
