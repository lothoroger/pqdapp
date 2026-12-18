import union from 'lodash.union';
import isEmpty from 'lodash.isempty';

const barColors = [
  '#81c784', // green
  '#3296dc', // blue
  '#00796b', // teal
  '#01579b', // dark blue
  '#263238', // dark
];

const software_type = [
  'LTCC',
  'CC',
  'RS',
  'SS',
];

// Chart JS options
class Report {
  // static report properties
  id = 'system-01';
  title = 'P1040 Software (Last 12 Months)';

  // Options for the report input
  reportOptions = {
    timeframe: 'month',
  };

  /**
   * Formats the API data for display using the chart
   * @param {Object} data Record data object from the api
   * @returns Data formated specifically for the HierarchicalScale plugin
   */
  formatDataForChart(data) {
    const labels = [];
    const datasets = {};
    let flatRecords = [];

    // calculate level 2 keys becuase we need a data entry for each one
    // but not every level 2 will contain every possible level 2 key
    const allKeys = Object.keys(data).map((level1) => Object.keys(data[level1]));
    let level2Keys = union(...allKeys).sort();

    // status has it's own order, not alphabetical
    if (software_type.includes(level2Keys[0])) {
      level2Keys = software_type;
    }

    // Level 1
    Object.keys(data)
      .sort()
      .forEach((level1) => {
        // save the label
        labels.push(level1.toUpperCase());
      
        // Level 2
        level2Keys.forEach((level2) => {
          const label2 = level2.toUpperCase();
          // ensure index
          if (!datasets[label2]) {
            datasets[label2] = [];
          }

          const records = data[level1][level2];

          // attach the data to the appropriate set
          datasets[label2].push(records?.length || 0);

          // TODO: This would be a good place to inject data fields

          // save the data in the trees
          if (!isEmpty(records)) {
            flatRecords = flatRecords.concat(records);
          }
        });
      });

    const setAttrs = {
      borderWidth: 1,
      borderColor: 'white'
    };

    const chartData = {
      labels,
      datasets: Object.keys(datasets).map((key, i) => ({
        ...setAttrs,
        label: key,
        data: datasets[key],
        backgroundColor: barColors[i % barColors.length],
      })),
    };

    return [chartData, flatRecords];
  }

  // Report input data
  generateInputData(options = this.reportOptions) {
    const { timeframe } = options;
    this.inputData = {
      filters: [
        { // No invalid records
          field: 'Software Grading Information.software_type',
          value: {
            SS: true,
            RS: true,
            CC: true,
            LTCC: true,
          }
        },
        { 
          field: "Software Grading Information.sqa",
          value: "P1040"
        },
        { field: "Software Grading Information.created", value: { range: "Last year" } }
      ],
      fields: {
        'Software Grading Information': {
          id: true,
          status: true,
          created: true,
          software_designation: true,
          software_type: true,
          srl: true,
          sqa: true,         
        },
        'Software Identification/General Criteria/Additional Information': {
          description: true,
          software_name: true,
          version: true,
          general_criteria: true,
        },
        'Detailed Software Information': {
           
        },
        'ESM Chapter 21 Software': {
        },
        signatures: {
          rlm$user$z_number: true,
          rlm$user$name: true,
          rlm$user$group: true,
          rlm$status: true,
          rlm$date: true,
          softwareowner$user$z_number: true,
          softwareowner$user$name: true,
          softwareowner$user$group: true,
          softwareowner$status: true,
          softwareowner$date: true,
          ulda$user$z_number: true,
          ulda$user$name: true,
          ulda$user$group: true,
          ulda$status: true,
          ulda$date: true,
          sme$user$z_number: true,
          sme$user$name: true,
          sme$user$group: true,
          sme$status: true,
          sme$date: true,
        }
      },
      groups: [
        {
          field: 'Software Grading Information.created',
          type: 'date',
          grouping: timeframe,
        },
        {
          field: 'Software Grading Information.software_type',
        }
      ],
      order: [
        'Software Grading Information.id',
        'Software Grading Information.status',
        'Software Grading Information.created',
        'Software Grading Information.software_type',
        'Software Grading Information.srl',
        'Software Grading Information.sqa',
        'Software Grading Information.software_designation',
        'Software Identification/General Criteria/Additional Information.description',
        'Software Identification/General Criteria/Additional Information.software_name',
        'Software Identification/General Criteria/Additional Information.version',
        'Software Identification/General Criteria/Additional Information.general_criteria',
        'signatures.softwareowner$z_number',
        'signatures.softwareowner$name',
        'signatures.softwareowner$group',
        'signatures.rlm$z_number',
        'signatures.rlm$name',
        'signatures.rlm$group',
        'signatures.rlm$directorate',
        'signatures.ulda$z_number',
        'signatures.ulda$name',
        'signatures.ulda$group',
        'signatures.sme$z_number',
        'signatures.sme$name',
        'signatures.sme$group',
      ],
    };

    return this.inputData;
  }
}

const Report01 = new Report();

export default Report01;
