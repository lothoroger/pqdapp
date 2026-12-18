/**
 * This is the NCR custom Font Awesome Icon Library.
 * This allows us to just import one component FontAwesomeIcon, and Reference
 * icons imported here with just strings, instead of importing each icon Where
 * it is used.
 */

// import the library and icons
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { makeStyles } from '@mui/styles';
import { config, library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleDoubleRight,
  faArchive,
  faArrowDown,
  faArrowLeft,
  faArrowRight,
  faAward,
  faBan,
  faBars,
  faBuilding,
  faCalendarAlt,
  faCertificate,
  faChartLine,
  faCheck,
  faCheckSquare,
  faChevronDown,
  faCircleNotch,
  faClipboardCheck,
  faCog,
  faCoffee,
  faDownload,
  faEdit,
  faEnvelope,
  faExternalLinkAlt,
  faEye,
  faEyeSlash,
  faFile,
  faFileDownload,
  // faFileExcel,
  // faFileImage,
  // faFilePdf,
  // faFileWord,
  faFolder,
  faGripLines,
  faHashtag,
  faHome,
  faInfoCircle,
  faImage,
  faLaptop,
  faLandmark,
  faList,
  faListAlt,
  faLock,
  faPaperclip,
  faPlus,
  faPrint,
  faQuestionCircle,
  faRedo,
  faSave,
  faSearch,
  faSignOutAlt,
  faSort,
  faSpinner,
  faSquare,
  faTag,
  faTrash,
  faTimes,
  faTimesCircle,
  faUpload,
  faUser,
  faUserCircle,
} from '@fortawesome/free-solid-svg-icons';

import {
  // faFile,
  faFileExcel,
  faFileImage,
  faFilePdf,
  faFileWord,
} from '@fortawesome/free-regular-svg-icons';

// add the imported icons to the library
library.add(
  faAngleDoubleRight,
  faArrowDown,
  faArrowLeft,
  faArrowRight,
  faArchive,
  faAward,
  faBan,
  faBars,
  faBuilding,
  faCalendarAlt,
  faCertificate,
  faChartLine,
  faCheck,
  // faCircleCheck,
  faCheckSquare,
  faChevronDown,
  faClipboardCheck,
  faCircleNotch,
  faCog,
  faCoffee,
  faDownload,
  faEdit,
  faEnvelope,
  faExternalLinkAlt,
  faEye,
  faEyeSlash,
  faFile,
  faFileDownload,
  faFileExcel,
  faFileImage,
  faFileWord,
  faFilePdf,
  faFolder,
  faGripLines,
  faHashtag,
  faHome,
  faInfoCircle,
  faImage,
  faLaptop,
  faLandmark,
  faList,
  faListAlt,
  faLock,
  faPaperclip,
  faPlus,
  faPrint,
  faQuestionCircle,
  faRedo,
  faSave,
  faSearch,
  faSignOutAlt,
  faSort,
  faSpinner,
  faSquare,
  faTag,
  faTimes,
  faTimesCircle,
  faTrash,
  faUpload,
  faUser,
  faUserCircle,
);

// we link the css needed directly in the _document.js file
config.autoAddCss = false;

const useStyles = (left, right) => makeStyles((theme) => ({
  icon: {
    marginRight: left ? theme.spacing() : undefined,
    marginLeft: right ? theme.spacing() : undefined,
  },
}));

function FAIcon(props) {
  const { className, left, right, ...rest } = props;
  const classes = clsx(useStyles(left, right)().icon, className);
  return <FontAwesomeIcon className={classes} {...rest} />;
}

FAIcon.propTypes = {
  className: PropTypes.string,
  left: PropTypes.bool,
  right: PropTypes.bool,
};

export default FAIcon;
