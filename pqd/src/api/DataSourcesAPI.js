import axios from 'axios';
import config from './config';
import { AuthAPI } from 'lanl-weblogin-oauth2';

class DataSourcesAPI {
  async getProjects() {
    try {
      const { data } = await axios({
        url: `${config.api.url}/data-sources/projects`,
        headers: { Authorization: `Bearer ${AuthAPI.token}` },
        withCredentials: true,
      });

      return { data };

    } catch (error) {
      console.log('Error in DataSourcesAPI.getProject()', error);
      return { error: error.response };
    }
  }

  async getTAs() {
    try {
      const { data } = await axios({
        url: `${config.api.url}/data-sources/tas`,
        headers: { Authorization: `Bearer ${AuthAPI.token}` },
        withCredentials: true,
      });

      return { data };

    } catch (error) {
      console.log('Error in DataSourcesAPI.getTAs()', error);
      return { error: error.response };
    }
  }
}

const dataSourcesApi = new DataSourcesAPI();

export default dataSourcesApi;
