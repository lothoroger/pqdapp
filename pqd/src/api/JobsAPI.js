import axios from 'axios';
import config from './config';
import { AuthAPI } from 'lanl-weblogin-oauth2';

class JobsAPI {
  async Day14Notifications() {
    try {
      const { data } = await axios({
        url: `${config.api.url}/jobs/day-14-notifications`,
        headers: { Authorization: `Bearer ${AuthAPI.token}` },
        withCredentials: true,
      });

      return { data };

    } catch (error) {
      console.log('Error in JobsAPI.Day14Notifications()', error);
      return { error: error.response };
    }
  }
}

const dataSourcesApi = new JobsAPI();

export default dataSourcesApi;
