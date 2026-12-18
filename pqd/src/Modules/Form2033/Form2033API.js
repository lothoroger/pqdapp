import config, { makeRequest } from '../../api/config';

/**
 * The PQD ExhibitH API
 */
class Form2033API {
  /**
   * Creates a new ExhibitH in the system
   * @param {Object} formData Data for the new category
   */
  add(formData) {
    return makeRequest({
      method: 'post',
      url: `${config.api.url}/form2033/`,
      source: `Form2033API.add(${formData})`,
      data: formData,
    });
  }

  /**
   * Gets the given ExhibitH
   * @param {String} id The ID of the category to get
   */
  get(id) {
    return makeRequest({
      url: `${config.api.url}/form2033/${id}`,
      source: `Form2033API.get(${id})`,
    });
  }

  /**
   * Gets all of the ExhibitH
   */
  getAll() {
    return makeRequest({
      url: `${config.api.url}/form2033/all`,
      source: 'Form2033API.getAll()',
    });
  }

  /**
   * Updates the given category with new data
   * @param {Object} formData Data for the updated category
   */
  update(formData) {
    return makeRequest({
      method: 'put',
      url: `${config.api.url}/form2033`,
      data: formData,
      source: `Form2033API.update(${formData})`,
    });
  }

  search(term) {
    return makeRequest({
      method: 'post',
      url: `${config.api.url}/form2033/search`,
      data: { term },
    });
  }
}

const Form2033_API = new Form2033API();

export default Form2033_API;
