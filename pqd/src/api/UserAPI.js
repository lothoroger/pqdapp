import config, { makeRequest } from './config';

/**
 * The API for interaction with the Users collection
 * All functions have a similar return signature:
 * @returns {Object} An object with one of two keys, `data` which
 *  is the reponse data if the function was successful or `error`
 *  which is the error returned by the api. NOTE: `data` is actually
 *  an appropriate keyword for each function to make it more readable.
 */
class UserAPI {
  constructor() {
    this._users = null;
  }

  /**
   * Gets the given user from the Users collection
   * @param {String} z_number The z_number the user to get
   */
  async get(z_number) {
    return makeRequest({
      url: `${config.api.url}/user/${z_number}`,
      source: `UserAPI.get(${z_number}) Error`,
    });
  }

  /**
   * Retrieves the Users with name and org data and caches
   * the result in memory for subsequent calls.  Page refreshes
   * will clear the cache
   */
  async getAll(role) {
    // if there are no cached users, get them from the API
    if (!this._users) {
      const { data, error } = await makeRequest({
        url: `${config.api.url}/user`,
        source: `UserAPI.getAll(${role}) `
      });

      // forward the error
      if (error) {
        return { error };
      }

      // cache the results
      this._users = data;
    }

    // if a specific roles is passed in filter by that role
    let users = this._users;
    if (role) {
      users = users.filter((user) => user.roles?.includes(role));
    }

    return { data: users };
  }

  /**
   * Adds a new User to the system
   * @param {Object} data Form data for the new NCRC
   */
  async add(formData) {
    const { data, error } = await makeRequest({
      method: 'post',
      url: `${config.api.url}/user`,
      data: formData,
      source: `UserAPI.add(${JSON.stringify(formData)})`
    });

    // forward the error
    if (error) {
      return { error };
    }

    // Update the cached user if they are in the cache
    let newUser = true;
    this._users = this._users.map((user) => {
      if (user.z_number === data.z_number) {
        newUser = false;
        return data;
      }

      return user;
    });

    // add them to the cache if they are not
    if (newUser) {
      this._users.push(data);
    }

    return { data: this._users };
  }

  async changeRoles(formData) {
    const { z_number, roles } = formData;
    const { data, error } = await makeRequest({
      method: 'post',
      url: `${config.api.url}/user/${z_number}`,
      data: formData,
      source: `UserAPI.setRoles(${z_number}, ${roles})`
    });

    // forward the error
    if (error) {
      return { error };
    }

    // Update the cached user if they are in the cache
    let newUser = true;
    this._users = this._users.map((user) => {
      if (user.z_number === data.z_number) {
        newUser = false;
        return data;
      }

      return user;
    });

    // add them to the cache if they are not
    if (newUser) {
      this._users.push(data);
    }

    return { data: this._users };
  }

  /**
   * Removes a role from a user
   * @param {String} z_number Z# of the NCRC to be removed
   */
  async delete(z_number, role) {
    const { error } = await makeRequest({
      method: 'delete',
      url: `${config.api.url}/user/${z_number}`,
      source: `UserAPI.delete(${z_number}, ${role})`,
    });

    // forward the error
    if (error) {
      return { error };
    }

    // Remove the user from the cache
    this._users = this._users.filter((u) => u.z_number !== z_number);

    return { data: this._users };
  }

  /**
   * Search for employees based on a term
   * @param {Object} data Form data for the new NCRC
   */
  async search(term) {
    return makeRequest({
      method: 'post',
      url: `${config.api.url}/user/search`,
      data: { term },
      source: `UserAPI.search(${term})`,
    });
  }

  /**
   * Checks whether or not a training curricula has be completed
   * @param {*} z_number The user to check
   * @param {*} curricula The curricula number to check
   */
  async trainingCheck(z_number, curricula) {
    return makeRequest({
      method: 'post',
      url: `${config.api.url}/user/training-check`,
      data: { z_number, curricula },
      source: `UserAPI.search(${z_number}, ${curricula})`,
    });
  }
}

const user_api = new UserAPI();

export default user_api;
