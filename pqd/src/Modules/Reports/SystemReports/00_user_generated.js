// Chart JS options
class UserGeneratedReport {
  // Options for the report input
  reportOptions = {};

  // specify properties for the chart
  chartProps = {};

  constructor(inputData) {
    const { _id, title, ...rest } = inputData;

    this.id = inputData._id;
    this.title = inputData.title;
    this.inputData = { ...rest };
  }

  /**
   * Formats the API data for display using the chart
   * @param {Object} data Record data object from the api
   * @returns null
   */
  formatDataForChart(data) {
    return null;
  }

  // Report input data
  generateInputData(options = this.reportOptions) {
    return this.inputData;
  }
}

export default UserGeneratedReport;
