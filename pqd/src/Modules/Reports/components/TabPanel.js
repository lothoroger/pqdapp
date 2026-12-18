import React from 'react';
import PropTypes from 'prop-types';
import { makeStyles } from 'tss-react/mui';

function TabPanel(props) {
  const { children, value, index, ...rest } = props;
  const useStyles = makeStyles()((theme) => ({
    panel: {
      padding: theme.spacing(2),
    },
  }));
  const { classes } = useStyles();

  return value === index && (
    <div
      className={classes.panel}
      role="tabpanel"
      hidden={value !== index}
      id={`full-width-tabpanel-${index}`}
      aria-labelledby={`full-width-tab-${index}`}
      {...rest}
    >
      {children}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

export default TabPanel;
