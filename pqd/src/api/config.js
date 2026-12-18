import axios from 'axios';
import { AuthAPI } from 'lanl-weblogin-oauth2';

// read the .env file
const {
  REACT_APP_HOST_NAME: hostName,
  REACT_APP_HOST_PORT: hostPort,
  REACT_APP_API_PORT: apiPort,
  REACT_APP_URL_PREFIX: urlPrefix = 'http://',
  REACT_APP_ENV: env,
} = process.env;

// api prefix
const apiBase = '/api';

// construct urls
const hostUrl = `${urlPrefix}${hostName}${hostPort ? ':' + hostPort : ''}`;
const apiUrl = `${urlPrefix}${hostName}${apiPort ? ':' + apiPort : ''}`;
const originalUrl = window.location.href;
const config = {
  app: {
    name: 'pqd',
    roles: {
      systemRoles: {
        'Super Admin': 'supAdmin',
        developer: 'dev',
      },
      exHRoles: { 'ExhibitH & Accept Admin': 'exHAccAdmin' },
      f2033Roles: {
        'F2033 Admin': 'F2033Admin',
        'F2033 Editor': 'F2033Editor',
        'SQA-SME': 'sme',
      },
    },
  },
  api: {
    url: `${apiUrl}${apiBase}`,
    loginUrl: `${apiUrl}${apiBase}/auth/login?originalUrl=${originalUrl}`,
    logoutUrl: `${apiUrl}${apiBase}/auth/logout`,
    verifyUrl: `${apiUrl}${apiBase}/auth/login-success`,
    public: `${apiUrl}/public`,
  },
  env,
  host: {
    url: hostUrl,
    name: hostName,
  },
};

/**
 * Makes the axios call with common options
 * @param {Object} options Options to pass to the axios call
 * @returns {Object} results in the shape {data, error}
 */
async function makeRequest(options) {
  const { source, ...rest } = options;

  try {
    const { data } = await axios({
      headers: { Authorization: `Bearer ${AuthAPI.token}` },
      withCredentials: true,
      ...rest,
    });

    // return the response data
    return { data };

  } catch (error) {
    console.error(error);
    console.error(`Source: ${source}`);

    return { error: error.message };
  }
}

export default config;
export { makeRequest };
