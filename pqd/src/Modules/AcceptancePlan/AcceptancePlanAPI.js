import config, { makeRequest } from '../../api/config';

/**
 * The PQD Acceptance Plan API
 */
class Acceptanceplan_API {
  /**
   * Creates a new Acceptance Plan in the system
   * @param {Object} formData Data for the new category
   */
  add(formData) {
    return makeRequest({
      method: 'post',
      url: `${config.api.url}/acceptanceplan/`,
      source: `acceptanceplanAPI.add(${formData})`,
      data: formData,
    });
  }

  /**
   * Gets the given Acceptance Plan
   * @param {String} id The ID of the category to get
*/
  get(id) {
    return makeRequest({
      url: `${config.api.url}/acceptanceplan/${id}`,
      source: `acceptanceplanAPI.get(${id})`,
    });
  }

  /**
   * Gets all of the ExhibitH
   */
  getAll() {
    return makeRequest({
      url: `${config.api.url}/acceptanceplan/all`,
      source: 'acceptanceplanAPI.getAll()',
    });
  }

  /**
   * Updates the given category with new data
   * @param {Object} formData Data for the updated category
   */
  update(formData) {
    return makeRequest({
      method: 'put',
      url: `${config.api.url}/acceptanceplan`,
      data: formData,
      source: `acceptanceplanAPI.update(${formData})`,
    });
  }

  search(term) {
    return makeRequest({
      method: 'post',
      url: `${config.api.url}/acceptanceplan/search`,
      data: { term },
    });
  }
}

const AcceptancePlanAPI = new Acceptanceplan_API();

export default AcceptancePlanAPI;
