/* global FormData */
import config, { makeRequest } from '../../api/config';

/**
 * The PQD ExhibitH API
 */
class ExhibitH_API {
  /**
   * Creates a new ExhibitH in the system
   * @param {Object} formData Data for the new category
   */
  add(formData) {
    // Attachment handling commented out in case its needed later
    // const { uploads, ...rest } = formData;

    // const formData2 = new FormData();
    // formData2.append('exhibit_H', JSON.stringify(rest));

    // if (uploads) {
    //   uploads.forEach((file) => formData2.append('uploads', file));
    // }

    return makeRequest({
      method: 'post',
      url: `${config.api.url}/exhibit-h`,
      source: `ExhibitHAPI.add(${formData})`,
      data: formData,
    });
  }

  /**
   * Gets the given ExhibitH
   * @param {String} id The ID of the category to get
   */
  get(id) {
    return makeRequest({
      url: `${config.api.url}/exhibit-h/${id}`,
      source: `ExhibitHAPI.get(${id})`,
    });
  }

  /**
   * Gets all of the ExhibitH
   */
  getAll() {
    return makeRequest({
      url: `${config.api.url}/exhibit-h/all`,
      source: 'ExhibitHAPI.getAll()',
    });
  }

  /**
   * Removes an attachment from an entry record
   */
  removeAttachment(id, name) {
    return makeRequest({
      method: 'delete',
      url: `${config.api.url}/exhibit-h/removeAttachment/${id}`,
      params: { name },
    });
  }

  /**
   * Updates the given category with new data
   * @param {Object} formData Data for the updated category
   */
  update(formData) {
    const { uploads, ...rest } = formData;

    // build a multi-part/formData object
    const formData2 = new FormData();
    formData2.append('exhibit_H', JSON.stringify(rest));

    // not all submissions require attachments
    if (uploads) {
      uploads.forEach((file) => formData2.append('uploads', file));
    }

    return makeRequest({
      method: 'put',
      url: `${config.api.url}/exhibit-h`,
      source: `ExhibitHAPI.update(${JSON.stringify(formData)})`,
      data: formData2
    });
  }

  search(term) {
    return makeRequest({
      method: 'post',
      url: `${config.api.url}/exhibit-h/search`,
      data: { term },
    });
  }
}

const ExhibitHAPI = new ExhibitH_API();

export default ExhibitHAPI;
