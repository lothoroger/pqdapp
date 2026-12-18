import isEmpty from 'lodash.isempty';
import { HierarchicalScale } from 'chartjs-plugin-hierarchical';

// Chart JS options
class Report {
  // static report properties
  id = 'system-01';
  title = '01 - All Counts (Date Identified, OM Org, ML)';

  // Options for the report input
  reportOptions = {
    org: 'ALD',
    timeframe: 'quarter',
  };

  // specify properties for the chart
  chartProps = {
    id: `${this.id}-chart`,
    options: {
      scales: {
        x: {
          hierarchyGroupLabelPosition: 'center',
          id: 'primary',
          padding: 60,
          // scaleLabel: {}, // <-- required for HierarchicalScale plugin v3.0.0-beta9 or it will crash
          stacked: true,
          static: true,
          type: HierarchicalScale.id,
        },
        y: {
          stacked: true,
        },
      }
    },
  };

  /**
   * Formats the API data for display using the chart
   * @param {Object} data Record data object from the api
   * @returns Data formated specifically for the HierarchicalScale plugin
   */
  formatDataForChart(data) {
    let flatRecords = [];
    const labels = [];

    // time periods
    Object.keys(data)
      .sort()
      .forEach((time) => {
        const groups = Object.keys(data[time]).sort();

        // save the label structure
        labels.push({
          label: time,
          expand: true,
          children: groups,
        });

        // sub totals and sub sets
        const sub = {
          ml1: { key: 'ML-1', total: 0, set: [] },
          ml2: { key: 'ML-2', total: 0, set: [] },
          ml3: { key: 'ML-3', total: 0, set: [] },
          ml4: { key: 'ML-4', total: 0, set: [] },
        };

        groups.forEach((group) => {
          // for each sub group, extract the records and total counts
          Object.keys(sub).forEach((key) => {
            const records = data[time][group]?.[sub[key].key];

            // save counts of each level
            const mlCount = records?.length || 0;
            sub[key].total += mlCount;
            sub[key].set.push(mlCount);

            // TODO: This would be a good place to inject data fields

            // save the records in a flat list
            if (!isEmpty(records)) {
              flatRecords = flatRecords.concat(records);
            }
          });
        });

      });

    const setAttrs = {
      borderWidth: 1,
      borderColor: 'white'
    };

    const chartData = {
      labels,
      datasets: [
        {
          ...setAttrs,
          label: 'ML-4',
          backgroundColor: '#81c784', // green
        },
        {
          ...setAttrs,
          label: 'ML-3',
          backgroundColor: '#3296dc', // blue
        },
        {
          ...setAttrs,
          label: 'ML-2',
          backgroundColor: '#00796b', // teal
        },
        {
          ...setAttrs,
          label: 'ML-1',
          backgroundColor: '#263238', // dark
        },
      ]
    };

    return [chartData, flatRecords];
  }

  // Report input data
  generateInputData(options = this.reportOptions) {
    const { org, timeframe } = options;

    this.inputData = {
      filters: [
        { // No invalid records
          field: 'metaData.status',
          value: {
            Pending: true,
            'RLM Reviewing': true,
            'DA Reviewing': true,
            'SME Reviewing': true,
            Completed: true,
          }
        },
      ],
      fields: {
        metaData: {
          id: true,
          status: true,
          ltcc: true,
          created: true,
        },
        'Software Identification/General Criteria/Additional Information': {
          description: true,
          software_name: true,
          version: true,
          general_criteria: true,
        },
        'non-ltcc': {
          sqa: true,
          software_designation: true,
          esm_management_level: true,
          esm_ssc_status: true,
          software_type: true,
          srl: true,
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
          field: 'metaData.created',
          type: 'date',
          grouping: timeframe,
        },
        {
          field: 'metaData.status',
        }
      ],
      order: [
        'metaData.id',
        'metaData.status',
        'metaData.ltcc',
        'metaData.created',
        'Software Identification/General Criteria/Additional Information.description',
        'Software Identification/General Criteria/Additional Information.software_name',
        'Software Identification/General Criteria/Additional Information.version',
        'Software Identification/General Criteria/Additional Information.general_criteria',
        'Non-LTCC.software_designation',
        'Non-LTCC.sqa',
        'Non-LTCC.srl.software_type',
        'Non-LTCC.esm_management_level',
        'Non-LTCC.esm_ssc_status',
        'Non-LTCC.srl',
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
