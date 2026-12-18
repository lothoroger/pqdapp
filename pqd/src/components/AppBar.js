import PropTypes from 'prop-types';
import { withRouter } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';

import {
  AppBar as MuiAppBar,
  Box,
  IconButton,
  Toolbar,
  Typography,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';

import FAIcon from '../images/icons';
import SearchField from './forms/SearchField';
import AcceptancePlanAPI from '../Modules/AcceptancePlan/AcceptancePlanAPI';
import ExhibitHAPI from '../Modules/ExhibitH/ExhibitHAPI';
import Form2033_API from '../Modules/Form2033/Form2033API';
import { softwareGradeSummary } from '../Modules/Form2033/Form2033Form/helpers';

const drawerWidth = 240;

const useStyles = makeStyles()((theme) => ({
  appBar: {
    backgroundColor: theme.palette.light,
    color: theme.palette.text.main,
    marginLeft: drawerWidth,
    [theme.breakpoints.up('md')]: {
      width: `calc(100% - ${drawerWidth}px)`,
    },
  },
  grow: {
    flexGrow: 1
  },
  menuButton: {
    marginRight: 20,
    [theme.breakpoints.up('md')]: {
      display: 'none',
    },
  },
  appBarButton: {
    [theme.breakpoints.up('md')]: {
      display: 'none',
    },
  },
  search: {
    width: '100%',
    margin: '0 20px',
    [theme.breakpoints.down('xs')]: {
      margin: 0,
    }
  },
  link: {
    color: theme.palette.text.main,
    '&:hover': {
      color: theme.palette.secondary.main,
    }
  },
  profileContainer: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
  },
  profileName: {
    paddingLeft: '8px',
    display: 'inline',
  },
  title: {
    color: theme.palette.primary.main,
    fontWeight: 'bold',
    flexShrink: 0,
  },
}));

function AppBar(props) {
  const { handleNav, history, user } = props;
  const { classes } = useStyles();
  const [mobileSearch, setMobileSearch] = useState(false);
  const [mobileProfile, setMobileProfile] = useState(false);
  const searchOptionsRef = useRef('All');
  const [searchOptions, setSearchOptions] = useState('All');
  const category = new URLSearchParams(history.location.search).get('category');
  useEffect(() => {
    if (category && category !== searchOptionsRef.current) {
      setSearchOptions(category);
      searchOptionsRef.current = category;
    } else {
      setSearchOptions(searchOptions);
      searchOptionsRef.current = searchOptions;
    }
  }, [searchOptions, category]);

  const appTitle = 'Procurement Quality Documents';
  const appShortTitle = 'PQD';

  const hamburgerButton = (
    <IconButton
      color="inherit"
      aria-label="Open drawer"
      onClick={() => handleNav()}
      className={classes.menuButton}
    >
      <FAIcon icon='bars' />
    </IconButton>
  );

  const tailoredSearch = (value) => {
    if (/acceptanceplan/.test(window.location) || searchOptions === 'AccPlan') {
      searchOptionsRef.current = 'AccPlan';
      setSearchOptions('AccPlan');
      return AcceptancePlanAPI.search(value);
    }
    if (/exhibit-h/.test(window.location) || searchOptions === 'ExH') {
      searchOptionsRef.current = 'ExH';
      setSearchOptions('ExH');
      return ExhibitHAPI.search(value);
    }
    if (/form2033/.test(window.location) || searchOptions === 'F2033') {
      searchOptionsRef.current = 'F2033';
      setSearchOptions('F2033');
      return Form2033_API.search(value);
    }

    if (/home/.test(window.location) || searchOptions === 'All') {
      setSearchOptions('All');
      searchOptionsRef.current = 'All';
      return Promise.all([
        AcceptancePlanAPI.search(value),
        ExhibitHAPI.search(value),
        Form2033_API.search(value)
      ]);
    }
  };

  const tailoredResults = (record) => {
    if (/ACC/.test(record?.acc_id)) {
      return {
        formatResult: `${record?.acc_id}: EXH-ID: ${record?.id} IQPA-IQ-FD-${record?.fd}`,
        history: `/app/acceptanceplan/form/${record.id}`
      };
    }
    if (/EXH/.test(record?.id) && !/ACC/.test(record.acc_id)) {
      return {
        formatResult: `${record.id}: ${record.procurement_id} ${record.procurement_type} ${record.supply_options || 'No Supplier Options'}`,
        history: `/app/exhibit-h/${record.id}`
      };
    }
    if (/F2033/.test(record?.id)) {
      return {
        formatResult:
        <>
          {record.software_name || 'No Software Name'},{' '}
          {record.version || 'No version'},{' '}
          {softwareGradeSummary(record)}, {' '}
          {record.status}
        </>,
        history: `/app/form2033/${record.id}`
      };
    }
  };

  const search = (
    <SearchField
      formatResult={(record) => tailoredResults(record)?.formatResult}
      onGoButton={(value) => history.push(`/app/search?q=${value}&category=${searchOptions}`)}
      placeholder='Search'
      searchFunction={(value) => tailoredSearch(value)}
      selectResult={(record) => {
        history.push(
          tailoredResults(record).history,
          { name: user.name }
        );
      }}
      searchOptionsRef={searchOptionsRef}
      searchOptions={searchOptions}
      setSearchOptions={setSearchOptions}

    />
  );

  const searchButton = (
    <IconButton
      color='inherit'
      aria-label="Open Search"
      onClick={() => setMobileSearch(!mobileSearch)}
      className={classes.appBarButton}
    >
      <FAIcon icon='search' />
    </IconButton>
  );

  const profile = (
    <Typography variant="body2" color="inherit" noWrap className={classes.profileName}>
      {user.first_name} ({user.z_number})
    </Typography>
  );

  const profileButton = (
    <IconButton
      color="inherit"
      aria-label="Show User"
      onClick={() => setMobileProfile(!mobileProfile)}
      className={classes.appBarButton}
    >
      <FAIcon icon='user-circle' />
    </IconButton>
  );

  return (
    <MuiAppBar
      className={classes.appBar}
      position='fixed'
    >
      <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
        <Toolbar>
          {hamburgerButton}
          <div>
            <Typography variant="h6" color="inherit" noWrap className={classes.title}>
              <Box sx={{ display: { xs: 'block', lg: 'none' } }}>
                {appShortTitle}
              </Box>
              <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
                {appTitle}
              </Box>
            </Typography>
          </div>
          <div className={classes.search}>
            {search}
          </div>
          <div className={classes.profileContainer}>
            <FAIcon icon='user-circle' size='lg' />
            {profile}
          </div>
        </Toolbar>
      </Box>
      <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
        <Toolbar>
          {hamburgerButton}
          <div>
            <Typography variant="h6" color="inherit" noWrap className={classes.title}>
              {appShortTitle}
            </Typography>
          </div>
          <div className={classes.grow}></div>
          {searchButton}
          {profileButton}
          {mobileProfile && profile}
        </Toolbar>
        {mobileSearch &&
          <Toolbar>
            <div className={classes.search}>
              {search}
            </div>
          </Toolbar>
        }
      </Box>
    </MuiAppBar>
  );
}

AppBar.propTypes = {
  classes: PropTypes.object,
  handleNav: PropTypes.func,
  user: PropTypes.shape({
    first_name: PropTypes.string,
    z_number: PropTypes.string,
  }),
};

export default withRouter(AppBar);
