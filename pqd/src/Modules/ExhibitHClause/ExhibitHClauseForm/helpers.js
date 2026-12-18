
const blankValues = {
  activated: '',
  description: '',
  qc: '',
  title: '',
  user: {},
};

/**
 * Builds out a form object from the record in any state
 * @param {Object} record The auditor record as it stands
 */
export function initializeForm(record = {}) {
  // start with the blank form and override with anything in the record
  const initialValues = {
    ...blankValues,
    ...record,
  };
  if (initialValues && record.locked) {
    initialValues.user = {
      user: {
        name: initialValues.user.name,
        group: initialValues.user.group,
        z_number: initialValues.user.z_number
      },
      date: initialValues.updatedAt,
      status: 'approved'
    };
  }
  return initialValues;
}

export function getLocks(values) {

  return {
    form: values.locked,
  };
}

/**
 * Takes and entry and returns it's Link ID
 * @param {Object} entry A PQD Entry
 * @returns The PQD ID into one view
 */
export function getLinkId(Exbibit_HQC) {
  let item_id;
  if (Exbibit_HQC.id) {
    item_id = Exbibit_HQC.id;
  }
  return item_id;
}
