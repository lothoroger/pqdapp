import config, { makeRequest } from '../../api/config';

/**
 * The API for interaction with the NCR Reports
 * All functions have a similar return signature:
 * @returns {Object} An object with one of two keys, `data` which
 *  is the reponse data if the function was successful or `error`
 *  which is the error returned by the api. NOTE: `data` is actually
 *  an appropriate keyword for each function to make it more readable.
 */
class ReportAPI {
  /**
   * Saves a report on a users profile
   */
  async saveReport(formData) {
    return makeRequest({
      method: 'post',
      url: `${config.api.url}/report`,
      source: `Report.saveReport(${formData})`,
      data: formData,
    });
  }

  /**
   * Gets the given report id
   * @param {String} id The ID of the category to get
   */
  async getReport(id) {
    return makeRequest({
      url: `${config.api.url}/report/${id}`,
      source: `Report.getReport(${id})`,
    });
  }

  /**
   * Gets all the given report
   */
  async getAllReports() {
    return makeRequest({
      url: `${config.api.url}/report/all`,
      source: 'Report.getAllReports()',
    });
  }

  /**
   * Updates a report on a users profile
   */
  async updateReport(formData) {
    return makeRequest({
      method: 'put',
      url: `${config.api.url}/report`,
      source: `Report.updateReport(${formData})`,
      data: formData,
    });
  }

  /**
   * Deletes a report on a users profile
   */
  async deleteReport(id) {
    return makeRequest({
      method: 'delete',
      url: `${config.api.url}/report/${id}`,
    });
  }

  /**
   * Runs a report given the form data parameters
   */
  async runReport(formData) {
    return makeRequest({
      url: `${config.api.url}/report/run`,
      source: `Report.runReport(${formData})`,
      data: formData,
      method: 'post'
    });
  }
}

const report_api = new ReportAPI();

export default report_api;
