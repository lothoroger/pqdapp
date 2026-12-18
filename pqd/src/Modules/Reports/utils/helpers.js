import _capitalize from 'lodash.capitalize';
import isEmpty from 'lodash.isempty';
import moment from 'moment';
import { utils, writeFile } from 'xlsx';

import fieldMap from './fieldMap';

function formatRecordsForTable(records, order) {
  // The human names for fields for headers
  const headers = [];
  const localOrder = [...order];

  // flatten records and get the headers
  const flatRecords = records?.map((record, recordIndex) => {
    const flatRecord = [];

    // for each section and field
    Object.keys(record).forEach((section) => {
      Object.keys(records[0][section]).forEach((fieldName) => {
        const field = fieldMap[section][fieldName];
        let value = record[section][fieldName];

        // format dates
        if (value && field?.type === 'date') {
          value = moment(value).format('MM/DD/YYYY');
        }

        if (!isEmpty(localOrder)) {
          // get the index of this field in the localOrder
          const index = localOrder.indexOf(`${section}.${fieldName}`);

          // assign the same index in the record as in the order
          flatRecord[index] = value;

          // through the first record save table headers
          if (recordIndex === 0) {
            headers[index] = field;
          }
        } else {
          // just push if no order specified
          flatRecord.push(value);

          // through the first record save table headers
          if (recordIndex === 0) {
            headers.push(field);
          }
        }
      });
    });

    return flatRecord;
  });

  return [headers, flatRecords];
}

/**
 * Exports the data to an excel sheet, it's not pretty,
 * but it does it.
 */
function exportToExcel(data, title, contentFlags) {
  const worksheet = utils.aoa_to_sheet(data);
  const workbook = utils.book_new();
  utils.book_append_sheet(workbook, worksheet, 'Form 2033 Data');
  writeFile(workbook, `${title.replaceAll(' ', '_')}.xlsx`);
}

/**
 * Capitalizes a string if it starts with a letter
 * @param {String} str The string to capitalize
 * @returns The capitalized string if the string starts with an Alpha character
 *   otherwise it just returns the input
 */
function capitalize(str) {
  return /[a-z]/i.test(str.substr(0, 1)) ? _capitalize(str) : str;
}

function uncapitalize(str) {
  return /[a-z]/i.test(str.substr(0, 1)) ? str.toLowerCase() : str;
}

export {
  capitalize,
  exportToExcel,
  formatRecordsForTable,
  uncapitalize,
};
