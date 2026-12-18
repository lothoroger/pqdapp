// postgres DB connection
/* import { Client } from 'pg';

const clientInfo = {
  host: 'pid.lanl.gov',
  database: 'pid-prod',
  user: 'anonymous',
  password: 'password',
}; */
import axios from 'axios';
import https from 'https';

class ProjectDB {
  /**
   * Fetches a list of Projects from the projects database
   * @returns A list of projects with the following properties
   *   unique_id: Number
   *   pid: Number
   *   short_title: String
   *   status: String
   */

  async getProjects() {
    try {
      const response = await axios({
        url: 'https://pid.lanl.gov/project/pid?u=',
        proxy: false,
        httpsAgent: new https.Agent({ rejectUnauthorized: false, requestCert: false, agent: false }),
      });

      const results = response.data.results.map((cmap) => ({
        unique_id: cmap.id,
        pid: cmap.obj.pid,
        short_title: cmap.obj.short_title,
        status: cmap.obj.status
      }));

      return results;

    } catch (error) {
      return { error };
    }
  }
}

const projectDB = new ProjectDB();

export default projectDB;
