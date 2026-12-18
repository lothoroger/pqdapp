/* global FormData */
import axios from 'axios';

import { AuthAPI } from 'lanl-weblogin-oauth2';
import config from './config';

class FileAPI {
  static viewLink(id, fileName) {
    return `${config.api.public}/${id}/${fileName}`;
  }

  // get a list of files
  static async get(id) {
    if (id === undefined) {
      console.log('FileAPI get() error: No z_number specified');
      return { files: [] };
    }

    try {
      const { data: { files } } = await axios({
        method: 'get',
        url: `${config.api.url}/files/${id}`,
        headers: { Authorization: 'Bearer ' + AuthAPI.token },
        withCredentials: true,
      });

      // return the resulting file list
      return { files };

    } catch (error) {
      console.log('FilesAPI get error', error);
      return { error };
    };
  }

  static async upload(id, files) {
    if (id === undefined) {
      console.log('FileAPI upload() error: No znumber specified');
      return { files: [] };
    }

    // format the files for submission
    const data = new FormData();
    files.forEach((file) => data.append('attachments', file));

    try {
      const { data: { files } } = await axios({
        method: 'post',
        url: `${config.api.url}/files/${id}`,
        data,
        headers: { Authorization: 'Bearer ' + AuthAPI.token },
        withCredentials: true,
      });

      // return the resulting file list
      return { files };

    } catch (error) {
      console.log('FilesAPI upload error', error);
      return { error };
    }

  }

  static async remove(id, name) {
    if (id === undefined) {
      console.log('FileAPI remove() error: No id specified');
      return { files: [] };
    }

    try {
      const { data: { files } } = await axios({
        method: 'delete',
        url: `${config.api.url}/files/${id}`,
        params: { name },
        headers: { Authorization: `Bearer ${AuthAPI.token}` },
        withCredentials: true,
      });

      // return the resulting file list
      return { files };

    } catch (error) {
      console.log('FilesAPI remove error', error);
      return { error };
    }
  }
}

export default FileAPI;
