import fileSize from 'filesize';
import { Grid } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

import FAIcon from '../../../images/icons';

const useStyles = makeStyles()((theme) => ({
  content: {
    cursor: 'pointer',
    marginRight: theme.spacing(),
  },
  delete: {
    alignSelf: 'flex-start',
    cursor: 'pointer',
    '&:hover': {
      color: theme.palette.error.main,
    },
  },
  loading: {
    alignSelf: 'flex-start',
  },
  fileIcon: {
    cursor: 'pointer',
  },
  subtitle: {
    fontSize: '0.5rem',
  },
  tile: {
    border: `1px solid ${theme.palette.gray[200]}`,
    borderRadius: 4,
    width: 'fit-content',
    margin: 0,
    '&:hover': {
      backgroundColor: theme.palette.gray[100],
    },
    '& a:hover': {
      color: 'inherit',
    },
  },
  title: {
    fontSize: '0.875rem',
  },
  viewLink: {
    color: 'inherit',
  },
  jpg: {
    color: theme.palette.warning.main,
  },
  docx: {
    color: theme.palette.info.main,
  },
  xlsx: {
    color: theme.palette.success.main,
  },
  pdf: {
    color: theme.palette.error.main,
  },
}));

const fileIcons = {
  pdf: ['far', 'file-pdf'],
  jpg: ['far', 'file-image'],
  docx: ['far', 'file-word'],
  xlsx: ['far', 'file-excel'],
};

function FileTile(props) {
  const {
    file: { name, size },
    handleRemove,
    readOnly,
    viewLink,
  } = props;

  const { classes } = useStyles();
  const extension = name.slice(name.lastIndexOf('.') + 1).toLowerCase();

  return (
    <>
      <Grid container spacing={2} alignItems='center' className={classes.tile}>
        <Grid item className={classes.fileIcon}>
          <a target='_' href={viewLink} className={classes.viewLink}>
            <FAIcon prefix='far' icon={fileIcons[extension] || 'file'} className={classes[extension]} size='2x' />
          </a>
        </Grid>
        <Grid item className={classes.content}>
          <a target='_' href={viewLink} className={classes.viewLink}>
            <div className={classes.title}>{name}</div>
            <div className={classes.subtitle}>{fileSize(size)}</div>
          </a>
        </Grid>
        {!readOnly &&
          <Grid item className={classes.delete}>
            <FAIcon icon='times' size='lg' onClick={handleRemove} />
          </Grid>
        }
      </Grid>
    </>
  );
}

export default FileTile;
