import PropTypes from 'prop-types';
import isEmpty from 'lodash.isempty';
import { Grid } from '@mui/material';
import { useState } from 'react';

import AlertDialog from '../../AlertDialog';
import FileTile from './FileTile';

function FileList(props) {
  const {
    files,
    makeViewLink,
    onRemove,
    readOnly
  } = props;

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteDialogFile, setDeleteDialogFile] = useState({});

  /**
   * Handles removal of files
   * @param {object} file Containing the file name and index in the files list
   */
  function handleRemove(file) {
    onRemove(file);
    setDeleteDialogFile({});
    setDeleteDialogOpen(false);
  }

  if (!isEmpty(files)) {
    return (
      <>
        {/* delete confirmation dialog */}
        <AlertDialog
          open={deleteDialogOpen}
          content={`You are about to delete attachment ${deleteDialogFile.name}.  This cannot be undone!`}
          onClose={() => {
            setDeleteDialogFile({});
            setDeleteDialogOpen(false);
          }}
          onAccept={() => handleRemove(deleteDialogFile)}
          title='Delete Permanently?'
        />

        {/* The actual list of files */}
        <Grid container spacing={1}>
          {files.map((file, index) => {
            const viewLink = makeViewLink(file.name);

            return (
              <Grid item key={file.name} >
                <FileTile
                  file={file}
                  handleRemove={() => {
                    setDeleteDialogFile({ ...file, index });
                    setDeleteDialogOpen(true);
                  }}
                  readOnly={readOnly}
                  viewLink={viewLink}
                />
              </Grid>
            );
          })}
        </Grid>
      </>
    );
  }

  return null;
}

FileList.propTypes = {
  readOnly: PropTypes.bool,
  files: PropTypes.array,
  makeViewLink: PropTypes.func.isRequired,
  onLoad: PropTypes.func,
  onRemove: (props, propName, componentName) => {
    if (props.readOnly !== true && props[propName] === undefined) {
      return new Error('Failed prop type: The prop `remove` is required if the `readOnly` prop is not `true`');
    }

    // do the default function type check
    const propType = typeof props[propName];
    if (props[propName] && propType !== 'function') {
      return new Error(`Failed prop type: Invalid prop \`${propName}\` of type \`${propType}\` supplied to \`${componentName}\`, expected \`function\``);
    };
  },
};

export default FileList;
