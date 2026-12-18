import config, { makeRequest } from '../../api/config';

/**
 * The PQD ExhibitH API Clause
 */
class ExhibitHAPIClause {
  /**
   * Creates a new ExhibitH Clauses in the system
   * @param {Object} formData Data for the new category
   */
  add(formData) {
    return makeRequest({
      method: 'post',
      url: `${config.api.url}/exhibit-hqc/`,
      source: `ExhibitHAPIClause.add(${formData})`,
      data: formData,
    });
  }

  /**
   * Gets the given ExhibitH Clauses
   * @param {String} id The ID of the category to get
   */
  get(id) {
    return makeRequest({
      url: `${config.api.url}/exhibit-hqc/${id}`,
      source: `ExhibitHAPIClause.get(${id})`,
    });
  }

  /**
   * Gets all of the ExhibitH Clauses
   */
  getAll() {
    return makeRequest({
      url: `${config.api.url}/exhibit-hqc/all`,
      source: 'ExhibitHAPIClause.getAll()',
    });
  }
  /**
   * Updates the given category with new data
   * @param {Object} formData Data for the updated category
   */

  update(formData) {
    return makeRequest({
      method: 'put',
      url: `${config.api.url}/exhibit-hqc`,
      data: formData,
      source: `ExhibitHAPIClause.update(${formData})`,
    });
  }

  delete(formData) {
    return makeRequest({
      method: 'delete',
      url: `${config.api.url}/exhibit-hqc/${formData}`,
      data: formData,
      source: `ExhibitHAPIClause.delete(${formData})`,
    });
  }
}

const ExhibitH_APIClause = new ExhibitHAPIClause();

export default ExhibitH_APIClause;
