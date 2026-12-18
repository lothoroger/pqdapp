import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

import Select from './Select';
import DataSourcesAPI from '../../api/DataSourcesAPI';

function TASelectformik(props) {
  const [options, setOptions] = useState([]);

  // retreive the list of TA's
  useEffect(() => {
    async function getOptions() {
      const { data: options, error } = await DataSourcesAPI.getTAs();

      if (error) {
        console.log('TA list failed to load, please refresh the page');
      }

      if (options) {
        setOptions(options);
      }
    }

    getOptions();
  }, []);

  return (
    <Select
      isLoading={options.length === 0}
      options={options}
      {...props}
    />
  );
}

TASelectformik.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string.isRequired,
  touchedName: PropTypes.string,
};

export default TASelectformik;
