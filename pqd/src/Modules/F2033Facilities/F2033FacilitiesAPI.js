import config, { makeRequest } from '../../api/config';

class F2033Facilities_API {
  /**
   * Creates a new ExhibitH Clauses in the system
   * @param {Object} formData Data for the new category
   */
  add(formData) {
    return makeRequest({
      method: 'post',
      url: `${config.api.url}/f2033/facilities/`,
      source: `F2033FacilitiesAPI.add(${formData})`,
      data: formData,
    });
  }

  /**
   * Gets the given ExhibitH Clauses
   * @param {String} id The ID of the category to get
   */
  get(id) {
    return makeRequest({
      url: `${config.api.url}/f2033/facilities/${id}`,
    });
  }

  getAll() {
    return makeRequest({
      url: `${config.api.url}/f2033/facilities/all`,
      source: 'F2033FacilitiesAPI.getAll()',
    });
  }

  /**
   * Updates the given category with new data
   * @param {Object} formData Data for the updated category
   */

  update(formData) {
    return makeRequest({
      method: 'put',
      url: `${config.api.url}/f2033/facilities`,
      data: formData,
      source: `ExhibitHAPIClause.update(${formData})`,
    });
  }
}
const F2033FacilitiesAPI = new F2033Facilities_API();

export default F2033FacilitiesAPI;
