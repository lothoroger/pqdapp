import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

import Select from './Select';
import DataSourcesAPI from '../../api/DataSourcesAPI';

function ProjectsSelect(props) {
  const [options, setOptions] = useState([]);

  useEffect(() => {
    async function getProjects() {
      // retreive the list of Projects
      const { data, error } = await DataSourcesAPI.getProjects();

      if (error) {
        console.log('Projects list failed to load, please refresh the page');
      }

      if (data) {
        // create a list of strings
        const options = data.map(({ pid, short_title }) => `${pid} - ${short_title}`);
        options.unshift({ label: 'None', value: '' });

        setOptions(options);
      } else {
        console.error('<ProjectSelect /> Error: Fetching project list resulted in no data');
      }
    }

    getProjects();
  }, []);

  return (
    <Select
      isLoading={options.length === 0}
      options={options}
      {...props}
    />
  );
}

ProjectsSelect.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string.isRequired,
  touchedName: PropTypes.string,

};

export default ProjectsSelect;
