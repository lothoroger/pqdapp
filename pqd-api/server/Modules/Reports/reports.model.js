import dot from 'dot-object';
import isEmpty from 'lodash.isempty';
import moment from 'moment';

import Form2033 from '../Form2033/form2033.model';
import User from '../Core/Users/user.model';

/**
 * A small cache for helping the groupRecords() function not make so many async calls
 * NOTE: Busts on app restart
 */
const miniCache = {};

/**
 * Used to deliniate between filters that can be run on the DB and those that cannot
 * because we don't want these filters to eliminate results on the initial query
 */
const dynamicFilters = [
  'signatures.om$directorate',
];

class Reports {
  /**
   * Reads the miniCache for org data and fetches it if it doesn't find it
   * @param {String} z_number The user we want to know org data for
   * @param {String} group The group of the user, so we can cash that groups upper levels
   * @param {String} level One of Division, ALD, DD
   */
  async getCachedOrg(z_number, group, level) {
    // unexpected level key
    if (!['division', 'ald', 'dd'].includes(level)) {
      throw Error('Unexpected Level given, must be one of `division`, `ald`, `dd`');
    }

    // if it's in the cache and less than 24 hr old
    if (miniCache?.[group]?.[level] && moment().diff(miniCache[group].updated, 'hours') < 24) {
      return miniCache[group][level];
    }

    // if no group or z_number is passed in, return `unknown`
    if (!z_number) {
      return 'unknown';
    }

    // go get it!
    const { ald, dd, division } = await User.get(z_number);

    // add it to the cache
    miniCache[group] = { ald, dd, division, updated: moment() };

    return miniCache[group][level];
  }

  /**
   * Generates queries for signatures fields across the record
   * @param {String} signature The signature field
   * @param {String} field The subField of that signature to query
   * @param {String} value The token to match on
   */
  generateSignatureFilter(approver, field, value) {
    // remove leading & trailing commas at
    const trimmedValue = value.trim().replace(/(^,)|(,$)/g, '');
    // Now replace them with ORs (|) in regex statement
    const regex = new RegExp(trimmedValue.trim().replace(/[\s,]+/g, '|'), 'i');
    if (!approver) {
      const filter = {
        $or: [
          { [`rlm.user.group`]: regex },
          { [`softwareowner.user.group`]: regex },
        ],
      };
      return filter;
    }
    const filter = {
      $or: [
        { [`${approver}.user.${field}`]: regex },
        { [`${approver}.${field}`]: regex },
      ],
    };
    return filter;
  }

  /**
    * Some filters come with 'Software Grading Information' attached which are just
    * top level fields and we need to strip 'Software Grading Information' portion.
    * @param {Object} formData The filters and fields provided by the user
    */
  stripSoftwareGradingInformation(filters) {
    // filter out the Software Grading Information filters but remake them and save
    // for later, keep everything else
    return filters?.map((filter) => {
      let { field, value } = filter;
      if (/Software Grading Information/.test(field)) {
        [, field] = field.split('.');

        // convert ltcc and rejected from yes/no to true/false
        if (['sqa', 'software_designation'].includes(field)) {
          field = 'not_ltcc.' + field;
        }

        return { field, value };
      }

      return filter;
    });
  }

  /**
   * Generates a mongo query based on the filters provided
   * NOTE: This function does not include date filters because dates are
   *   stored in multiple formats across fields and records <- this might
   *   be a bigger problem down the road, but we will just hadle dates
   *   differently for the time being
   * @param {Object} filters Filters to parse into a mongo query
   */
  generateQuery(filters) {
    // parse each filter
    const query = filters
      .filter(({ field }) => !dynamicFilters.includes(field))
      .map(({ field: dotField, value }) => {
        const subQuery = {};
        let field = dotField;

        // if This field is a user signature
        if (/signatures/.test(dotField)) {
          // strip `signatures`
          [, field] = dotField.split('.');

          // parse the subfield
          const [approver, subField] = field.split('$');
          // generate the sub-query
          return this.generateSignatureFilter(approver, subField, value);
        }
        if (field === 'owningGroup') {
          return this.generateSignatureFilter('', '', value);
        }
        const actualCheckbox = [
          'general_criteria',
          'not_ltcc.fod',
          'es_software',
          'not_ltcc.software_criteria',
          'not_ltcc.software_risk'
        ];
        // reformat $ strings into dot strings
        // NOTE: this could be replaced with replaceAll(), but it wasn't
        //       implemented until node 15
        while (field.indexOf('$') !== -1) {
          // replaces only the first instance of $
          field = field.replace('$', '.');
        }

        if (/Detailed Software Information/.test(field) || /ESM Chapter/.test(field)) {
          [, field] = dotField.split('.');
          field = 'not_ltcc.' + field;
        }

        if (/Software Identification/.test(field)) {
          [, field] = dotField.split('.');
          if (field === 'software_criteria' || field === 'software_risk') {
            field = 'not_ltcc.' + field;
          }
        }

        if (/rejected/.test(field)) {
          [, field] = dotField.split('.');
        }

        // text, radio
        if (typeof value === 'string') {
          // there are comma separated tokens
          if (value.indexOf(',') !== -1 && field !== '__v') {
            // split the tokens up
            const tokens = value.split(',');

            // assemble them with an or operator
            subQuery.$or = tokens.map((token) => {
              const trimmed = token.trim();

              // check the validity of the number (0 is valid), unless it's a z_number
              const parsedValue = new RegExp(trimmed, 'i');

              return {
                [field]: parsedValue,
              };
            });

          } else if (field === '__v') {
            const tokens = value.split(',');
            // assemble them with an or operator
            subQuery.$or = tokens.map((token) => {
              const numberArray = +token.trim();

              return {
                [field]: numberArray,
              };
            });
          } else {
            const trimmed = value.trim();

            // check the validity of the number (0 is valid), unless it's a z_number
            let parsedValue = new RegExp(trimmed, 'i');

            // Boolean value converted from string 'Yes' or 'No to true/false
            if (field === 'rejected') {
              parsedValue = trimmed === 'Yes';
            }

            // rejected by role
            if (field === 'rejected_by_role') {
              subQuery[`${value}.valid_2033`] = 'No';
              return subQuery;
            }

            // save the number or a regex
            subQuery[field] = parsedValue;
          }

          // number, coerce to string
        } else if (typeof value === 'number') {
          subQuery[field] = `${value}`.trim();
          // date
        } else if (value?.range) {
          // skip

          // boolean
        } else if (typeof value === 'boolean') {
          subQuery[field] = value;

          // Multi-select
        } else if (field === 'not_ltcc.building_tas') {
          subQuery.$or = value.map((facility) => ({ [`${field}.id`]: facility.id }));

          // actual checkbox fields
        } else if (actualCheckbox.includes(field)) {
          subQuery.$or = Object.keys(value)
            .filter((key) => value[key]) // filter unselected boxes
            .map((key) => ({ [`${field}.${key}`]: true }));
          // checkbox filter
        } else {
          subQuery.$or = Object.keys(value)
            .filter((key) => value[key]) // filter unselected boxes
            .map((key) => ({ [field]: key }));
        };
        return subQuery;
      });
    query.push({ status: { $ne: 'Deleted' } });

    if (query.length >= 1) {
      return { $and: query };
    }

    return { status: { $ne: 'Deleted' } };
  }

  /**
   * Runs date filters on the given records and returns the filterd list
   * This function is used in stead of directly comparing dates in the
   * initial query using mongo operators because due to legacy date picker
   * inputs, date formats/types are not the same across all date fields.
   * This function allows for wrapping everything in moment() first and makes
   * comparisons straight forward even if it runs in O(n^2) time...
   * @param {Object} filters The report filters
   * @param {Object} records The Form2033 records to filter
   */
  runDateFilters(filters, records, now = moment()) {
    return records.filter((record) => {
      let valid = true;

      filters.forEach((filter) => {
        let { field } = filter;
        const { value } = filter;
        const { range } = value;

        // strip Software Grading Information from the field name
        if (/Software Grading Information/.test(field)) {
          [, field] = field.split('.');
        }

        // get the date field in question from the record
        const dateField = moment(dot.pick(field, record));

        // establish the start date of the range
        let start_date = moment(value.start_date).startOf('day');
        let end_date = moment(value.end_date).endOf('day');

        switch (range) {
          case 'Last 7 days':
            start_date = moment(now).subtract(7, 'days').startOf('day');
            end_date = moment(now).subtract(1, 'days').endOf('day');
            break;
          case 'Last 30 days':
            start_date = moment(now).subtract(30, 'days').startOf('day');
            end_date = moment(now).subtract(1, 'days').endOf('day');
            break;
          case 'Last 60 days':
            start_date = moment(now).subtract(60, 'days').startOf('day');
            end_date = moment(now).subtract(1, 'days').endOf('day');
            break;
          case 'Last 90 days':
            start_date = moment(now).subtract(90, 'days').startOf('day');
            end_date = moment(now).subtract(1, 'days').endOf('day');
            break;
          case 'Last year':
            start_date = moment(now).subtract(1, 'year').startOf('day');
            end_date = moment(now).subtract(1, 'days').endOf('day');
            break;
          case 'Older than 7 days':
            start_date = moment(now).subtract(7, 'days').startOf('day');
            break;
          case 'Older than 30 days':
            start_date = moment(now).subtract(30, 'days').startOf('day');
            break;
          case 'Older than 60 days':
            start_date = moment(now).subtract(60, 'days').startOf('day');
            break;
          case 'Older than 90 days':
            start_date = moment(now).subtract(90, 'days').startOf('day');
            break;
          case 'Older than a year':
            start_date = moment(now).subtract(1, 'year').startOf('day');
            break;
          case 'Previous Calendar Month':
            start_date = now.subtract(1, 'month').startOf('month');
            end_date = moment(start_date).endOf('month');
            now = moment();
            break;
          case 'Current Calendar Month':
            start_date = now.startOf('month');
            end_date = moment(start_date).endOf('month');
            break;
        }

        // calculate whether the date is within range
        // if valid is already false, keep it that way
        if (!/Older/.test(range)) {
          valid = valid &&
            Math.round(start_date.diff(dateField.startOf('day'), 'days', true)) <= 0 &&
            Math.round(end_date.startOf('day').diff(dateField.startOf('day'), 'days', true)) >= 0;
        } else {
          valid = valid &&
            Math.round(start_date.diff(dateField, 'days', true)) >= 0
        }
      });

      return valid;
    });
  }

  /**
   * Isolates dynamic filters from the filter list and runs them on the given records
   * returning an array with only those records that pass they dynamic filters
   * @param {Array} filters The array of all filters for this report
   * @param {Array} records The array of all records inlcuded up to this point
   */
  async runDynamicFilters(filters, records) {
    // Isolate the dynamic filters that apply to this report
    const dFilters = filters.filter(({ field }) => dynamicFilters.includes(field));
    let filteredRecords = records;
    // for each filter
    for (const filter of dFilters) {
      const recordsAfterThisFilter = [];

      // filter records with the current filter
      for (const record of filteredRecords) {

        // ALD filter
        if (filter.field === 'signatures.om$directorate') {
          const om = Form2033.getUserByRole(record, 'om');

          // some freshly initialized records my not have an OM, so skip them
          if (om) {
            const ald = await this.getCachedOrg(om.z_number, om.group, 'ald');

            if (ald === filter.value) {
              recordsAfterThisFilter.push(record);
            };
          }
        }
      }
      // save the list outside of the loop
      filteredRecords = recordsAfterThisFilter;
    };
    return filteredRecords;
  }

  /**
   * Takes a set of records and returns a new set of records with
   * only the fields marked true in the projection
   * @param {Object} records The records to project on
   * @param {Object} fields The field projection
   */
  projectFields(records, fields, filters) {

    return Promise.all(records.map(async (record) => {
      const projectedRecord = {};

      // sections
      for (const section of Object.keys(fields)) {
        // fields
        for (const field of Object.keys(fields[section])) {
          if (field !== 'all' && fields[section][field]) {

            // if This field is a user signature
            if (section === 'signatures') {
              // parse the subfield
              const [signature, subField] = field.split('$');

              // find the latest entry of the given signature and save that section
              // starting with closure go backwords through the sections until you find a value, then stop.
              let value;
              // save the current section

              // extract the user object
              const userObject = record?.[signature]?.user || record?.[signature];
              const userStates = record?.[signature]?.[subField];

              // don't assign a value if the userObject doesn't exist
              if (userObject) {
                // Directorate (ALD) is not a field stored on the record
                // so we have to populate that manually
                if (subField === 'directorate') {
                  value = await this.getCachedOrg(userObject.z_number, userObject.group, 'ald');
                } else {
                  // check to see if there is value there
                  value = userObject[subField];
                }
              }

              // ensure the upper index is there
              if (!projectedRecord.signatures) {
                projectedRecord.signatures = {};
              }

              // save the value on the record
              projectedRecord.signatures[field] = value || userStates || '';

            } else {
              let flatValue;
              // There is only one value but that may change in the future
              const es_softwareMap = {
                engin_services: 'Engineering Services Software'
              };
              const softwareTypeMap = {
                SS: 'SS',
                SSS: 'SS',
                SHADS: 'SS',
                SMACS: 'SS',
                RS: 'RS',
                CC: 'CC',
                LTCC: 'LTCC'
              };
              const sqaMap = {
                P1040: 'P1040',
                STD_342: 'STD-342-100'
              };
              const general_criteriaMap = {
                nuclear_Facilities: 'A hazard category 2 or 3 nuclear facility',
                nuclear_Facilities3: 'A below hazard category 3 nuclear facility',
                radiation_Protection: 'A facility performing activities subject to 10 CFR 835, Occupational Radiation Protection',
                facility_Hazard: 'An accelerator, live-firing range, biological hazard facility, high explosive facility, or moderate- or high-chemical hazard facility',
                mef_: 'For a LANL Mission Essential Function (MEF)',
                nuclear_Safety: 'The software will affect or potentially affect the nuclear safety of a LANL nuclear facility.',
                General: 'General Purpose Software',
                System: 'System Software',
                Tools: 'Software Tools',
                Firmware: 'Device Drivers, Firmware',
                Licenses: 'Software Licenses',
                Services: 'Software Services',
                Weapon: 'Production Agency, Weapon-related Software',
                NA: 'The software is custom developed, performs additional functions, and/or meets any additional criteria not listed above.'
              };

              const software_criteriaMap = {
                SSS1: 'The software is cited in a DOE-approved or other documented safety analysis.',
                SSS2: 'The software is cited in an approved hazard analysis per DOE P 450.4 and 48 Code of Federal Regulations (CFR) 970-5223-1.',
                SHADS1: `The software is used to classify, design, or analyze nuclear (including
                        radiological) facilities. The software is not part of an SSC but helps to
                        ensure the proper accident or hazards analysis of nuclear (including
                        radiological) facilities or an SSC that performs a safety function.`,
                SHADS2: `The software performs a hazard control function in support of a nuclear
                        (including radiological) facility, radiological safety management
                        programs, or technical safety requirements.`,
                SMACS1: `The software performs a control function necessary to provide adequate
                        protection from nuclear (including radiological) facility or radiological
                        hazards.`,
                SMACS2: `This software supports eliminating, limiting, or mitigating nuclear
                        hazards to workers, the public, or the environment as addressed in 10 CFR
                        830, 10 CFR 835, and DEAR ISMS clause 48 CFR 970.5223-1.`,
                RS1: `The software will be used for any of the purposes above but in a
                      non-nuclear (non-radiological) facility. Examples include software in or
                      for an accelerator, live-fire range, biological hazard facility, explosive
                      hazard facility, or a moderate- or high- hazard chemical facility.`,
                RS2: `Software whose failure could prevent LANL from performing a Mission
                      Essential Function (MEF) as described in
                      Continuity of Operations.`,
                NA: 'The software meets none of the listed criteria or functions above.',
              }

              const software_riskMap = {
                SRL1a: "The Software's failure could compromise a limiting condition for operation.",
                SRL1b: "The Software's failure could cause a reduction in the safety margin for a Safety SSC that is cited in a DOE approved documented safety analysis (DSA).",
                SRL1c: "The Software's failure could cause a reduction in the safety margin for other systems such as toxic or chemical protection systems that are cited in a DOE approved documented safety analysis.",
                SRL1d: `The Software's failure could cause a reduction in the safety margin
                        for other systems such as toxic or chemical protection systems that are
                        cited in an approved hazard analysis per DOE P 450.4 and 48 Code of
                        Federal Regulations (CFR) 970-5223-1.`,
                SRL1e: "The Software's failure could result in non-conservative safety analysis, design, or misclassification of facilities or SSCs.",
                SRL2a: 'The Software is or contains a database used to aid in decision making whose failure could impact safety SSC operation.',
                SRL2b: "The Software's failure could compromise the defense in depth capability for the nuclear (or radiological) facility.",
                SRL2c: "The Software's failure could result in incorrect analysis, design, monitoring, alarming, or recording of hazardous exposures to workers or the public.",
                SRL3a: "The Software's failure could cause a potential violation of regulatory permitting requirements.",
                SRL3b: "The Software's failure could affect environment, safety, health monitoring, or alarming systems.",
                SRL3c: "The Software's failure could affect the safe operation of an SSC.",
              }

              // flatten Software Identification/General Criteria/Additional Information
              if (section === 'Software Identification/General Criteria/Additional Information') {
                flatValue = record[field];
                if (field === 'general_criteria') {
                  flatValue = Object.keys(record[field])
                    .filter((key) => record[field][key])
                    .map((key) => general_criteriaMap[key]).join(', ');
                }
                if (field === 'es_software' && record[field]) {
                  flatValue = Object.keys(record[field])
                    .filter((key) => record[field][key])
                    .map((key) => es_softwareMap[key]).join(', ');
                }
                if (field === 'software_criteria') {
                  flatValue = Object.keys(record.not_ltcc[field]).filter((key) => record.not_ltcc[field][key])
                    .map((key) => software_criteriaMap[key]).join(', ');
                }
                if (field === 'software_risk') {
                  flatValue = Object.keys(record.not_ltcc[field]).filter((key) => record.not_ltcc[field][key])
                    .map((key) => software_riskMap[key]).join(', ');
                }
                // flatten not_ltcc
              } else if (section === 'Detailed Software Information' || field === 'sqa' || field === 'software_designation' || section === 'ESM Chapter 21 Software') {
                flatValue = record.not_ltcc?.[field];
                if (field === 'fod') {
                  flatValue = Object.keys(record.not_ltcc[field]).filter((key) => record.not_ltcc[field][key]).join(', ');
                }
                if (field === 'building_tas') {
                  flatValue = record.not_ltcc[field].map((building) => building.label).join(', ');
                }
                if (field === 'sqa') {
                  flatValue = sqaMap[record.not_ltcc[field]];
                }
                // flatten rejected
              } else if (section === 'rejected') {
                if (field === 'rejected_by_role') {
                  if (record.rlm?.valid_2033 === 'No' || record.rlm?.invalid_reason) {
                    flatValue = 'RLM';
                  }
                  if (record.ulda?.valid_2033 === 'No' || record.ulda?.invalid_reason) {
                    flatValue = 'DA';
                  }
                  if (record.sme?.valid_2033 === 'No' || record.sme?.invalid_reason) {
                    flatValue = 'SME';
                  }
                } else {
                  flatValue = record[field] ? 'Yes' : 'No';
                }
                // Software Grading Information values exists at the top level
              } else if (section === 'Software Grading Information') {
                if (typeof record[field] === 'boolean') {
                  flatValue = record[field] ? 'Yes' : 'No';
                } else {

                  flatValue = record[field];
                  if (field === 'software_type') {
                    flatValue = softwareTypeMap[record[field]];
                  }
                  if (field === 'owningGroup') {
                    record.rlm?.user.group && !(record.ltcc || record.rfp === 'Yes') ? flatValue = record.rlm?.user.group : flatValue = record.softwareowner?.user.group
                  }
                }

                // default, just get the value if it exists
              } else {
                // convert to field dot notation
                // NOTE: this could be replaced with replaceAll(), but it wasn't
                //       implemented until node 15
                let dotField = field;
                while (dotField.indexOf('$') !== -1) {
                  // replaces only the first instance of $
                  dotField = dotField.replace('$', '.');
                }

                // use dot notation to extract the value or 'undefined'
                flatValue = dot.pick(`${section}.${dotField}`, record);
              }

              // ensure the upper index is there
              if (!projectedRecord[section]) {
                projectedRecord[section] = {};
              }

              // zero is valid value
              // if not zero use the flat value
              // if no flat value use empty string
              projectedRecord[section][field] = flatValue === 0 ? 0 : flatValue || '';
            }
          }
        };
      };

      return projectedRecord;
    }));
  }

  /**
   * Recursively groups records based on the list of groups given.
   * @param {Array} records A list of projected records (see this.projectFields()) to group
   * @param {Array} groups A list of groups to sort them int
   * @returns An object with nested arrays of the records grouped
   */
  async groupRecords(records, groups) {
    // Some reports may not have groups
    if (!groups?.length) {
      return records;
    }

    // pop the first element off the array
    const [{ field, type, grouping }, ...remainingGroups] = groups;
    const groupedRecords = {};

    const ensureIndex = (index) => {
      if (!groupedRecords[index]) {
        groupedRecords[index] = [];
      }
    };

    // bin each record on the group
    for (const record of records) {
      let value;

      if (type === 'date') {
        value = dot.pick(field, record);

        if (value) {
          if (grouping === 'month') {
            // get and format the value
            value = moment(value).format('YYYY-MM');

          } else if (grouping === 'quarter') {
            // get the date value
            const date = moment(value).add(3, 'months');

            // LANL fiscal year starts Oct 1, so Q4 Calender = Q1 LANL
            value = `${date.year()}-Q${date.quarter()}`;
          }
        } else {
          value = 'unknown';
        }
      } else if (type === 'org') {
        const z_number = dot.pick(field[0], record);
        const group = dot.pick(field[1], record);
        switch (grouping) {
          case 'division':
            value = await this.getCachedOrg(z_number, group, 'division');
            break;
          case 'ALD':
            value = await this.getCachedOrg(z_number, group, 'ald');
            break;
          default:
            value = group;
        }
      } else {
        value = dot.pick(field, record);
      }

      // add the record to the list
      if (value) {
        ensureIndex(value);
        groupedRecords[value].push(record);
      }
    }

    // terminating condition before generating another round of promises...
    if (remainingGroups.length > 0) {
      // recusively group the records again by the next groups
      await Promise.all(Object.keys(groupedRecords).map(async (key) => {
        groupedRecords[key] = await this.groupRecords(groupedRecords[key], remainingGroups);
      }));
    };

    return groupedRecords;
  }

  /**
   * Curates a list of Form2033s to give a user based on the input criteria
   * @param {Ojbect} formData Filters, Fields, and other info
   */
  async run(formData) {
    // get query minus date filters
    const nonEmptyFilters = formData.filters.filter(({ field, value }) => !!field && !isEmpty(value));
    const filters = this.stripSoftwareGradingInformation(nonEmptyFilters);
    const query = this.generateQuery(filters);
    let results = await Form2033.find(query).lean();
    const inputValues = filters.reduce((acc, obj) => {
      acc[obj.field] = obj.value;
      return acc;
    }, {});
    // use date filters to further filter the results
    const dateFilters = formData.filters.filter((f) => !!f.value?.range);
    results = this.runDateFilters(dateFilters, results);
    // run any dynamic filters included in this report
    results = await this.runDynamicFilters(filters, results);
    // project the selected fields onto the records
    // NOTE: Manual projection is necessary due to date filters, signature fields, and dynamic filters
    results = await this.projectFields(results, formData.fields, inputValues);
    // group the records
    results = await this.groupRecords(results, formData.groups);
    return { results };
  }
}

const reports = new Reports();

export default reports;
