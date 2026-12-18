import { AuthAPI } from 'lanl-weblogin-oauth2';

export const blankValues = {
  acc_id: '',
  acc_procurement_id: '',
  acc_pqd_type: '',
  add_user_one: {},
  add_user_two: {},
  fd: '',
  FD102: {
    comments_state_two: {},
    comments_state_three: {},
    comments_state_four: {},
    fd: '',
    items: [],
    mlf102: '',
    supplier_attr: { Attribute: false },
    tier_two_attr_0: { Attribute: false },
    tier_two_attr_1: { Attribute: false },
    tier_two_attr_2: { Attribute: false },
    tier_two_attr_3: { Attribute: false },
    tier_two_attr_4: { Attribute: false },
    tier_two_attr_5: { Attribute: false },
    tier_two_attr_6: { Attribute: false },

    tier_two_comments_0: '',
    tier_two_comments_1: '',
    tier_two_comments_2: '',
    tier_two_comments_3: '',
    tier_two_comments_4: '',
    tier_two_comments_5: '',
    tier_two_comments_6: '',

    tier_three_comments_0: '',
    tier_three_comments_1: '',
    tier_three_comments_2: '',
    tier_three_comments_3: '',
    tier_three_comments_4: '',

    tier_four_comments_0: '',
    tier_four_comments_1: '',
    tier_four_comments_2: '',
    tier_four_comments_3: '',
    tier_four_comments_4: '',
    tier_four_comments_5: '',

    tier_two_questions: {},
    tier_three_questions: {
      Electric: false,
      Dimensions: false,
      Weld: false,
      Workmanship: false,
      Oils: false,
    },
    tier_four_questions: {
      Seals: false,
      Coating: false,
      Gas: false,
      Desiccant: false,
      Instruments: false,
      Reagents: false
    },
    tier_five_questions: {
      Witness: false,
      ASME: false,
      QAR: false
    },
  },
  FD103: {
    tier_one_comments_0: '',
    tier_one_comments_1: '',
    tier_one_comments_2: '',

    tier_proc_comments_0: '',
    tier_proc_comments_1: '',
    tier_proc_comments_2: '',

    other_comments: '',

    tier_one_questions: {
      TechVerf: false,
      Oversight: false,
      Conformance: false,
    },
  },
  FD104: {
    plan_comment: '',
    plan_revision: '',
    plan_number: '',
    plan_type: '',
    inspection: '',
    inspection_comment: '',
    sampling_plan: {},
    comments_state_two: {},
    comments_state_three: {},
    comments_state_four: {},
    receipts: [{
      characteristic_id: '',
      comment: '',
    }],
    supplier_attr: { Attribute: false },
    tier_two_attr_0: { Attribute: false },
    tier_two_attr_1: { Attribute: false },
    tier_two_attr_2: { Attribute: false },
    tier_two_attr_3: { Attribute: false },
    tier_two_attr_4: { Attribute: false },
    tier_two_attr_5: { Attribute: false },
    tier_two_attr_6: { Attribute: false },

    tier_two_comments_0: '',
    tier_two_comments_1: '',
    tier_two_comments_2: '',
    tier_two_comments_3: '',
    tier_two_comments_4: '',
    tier_two_comments_5: '',
    tier_two_comments_6: '',

    tier_three_comments_0: '',
    tier_three_comments_1: '',
    tier_three_comments_2: '',
    tier_three_comments_3: '',
    tier_three_comments_4: '',

    tier_four_comments_0: '',
    tier_four_comments_1: '',
    tier_four_comments_2: '',
    tier_four_comments_3: '',
    tier_four_comments_4: '',
    tier_four_comments_5: '',

    tier_two_questions: {},
    tier_three_questions: {
      Electric: false,
      Dimensions: false,
      Weld: false,
      Workmanship: false,
      Oils: false,
    },
    tier_four_questions: {
      Seals: false,
      Coating: false,
      Gas: false,
      Desiccant: false,
      Instruments: false,
      Reagents: false
    },
    tier_five_questions: {
      Witness: false,
      ASME: false,
      QAR: false
    },
  },
  id: '',
  ncrc: {},
  om: {},
  qd_09_comments: '',
  qd_09: false,
  tsme: {},
};

export const blankReceipts = {
  characteristic_id: '',
  comment: '',
};

export const blankItemRow = {
  item_desc: '',
  item_attr: '',
  acc_crit: '',
  meth_acc: {
    LANL: false,
    Source: false,
  },
};

/**
 * Builds out a form '' from the record in any state
 * @param {''} record The auditor record as it stands
 */
export function initializeForm(record = {}) {
  // start with the blank form and override with anything in the record
  const initialValues = {
    ...blankValues,
    ...record,
  };
  // assign the current user as TSME if authorized
  if (!record?.tsme?.user && record?.locked) {
    initialValues.tsme = {
      user: {
        name: initialValues.tsme.name,
        group: initialValues.tsme.group,
        z_number: initialValues.tsme.z_number,
      },
      date: initialValues.updated,
      status: 'approved',
    };
  }

  return initialValues;
}

export const tsmeReset = (values) => {
  if (values.tsme.user?.z_number !== AuthAPI.user.z_number) {
    values.tsme.user = AuthAPI.user;
  }
  return values.tsme;
};

export function getLocks(values) {
  return {
    form: values.locked,
  };
}

/**
 * Takes and entry and returns it's Link ID
 * @param {''} entry A PQDEntry
 * @returns The PQD ID into one view
 */
export function getLinkId(acceptanceplan) {
  let item_id;
  if (acceptanceplan.id) {
    item_id = acceptanceplan.id;
  }
  return item_id;
}

export function getDisplayId(acceptanceplan) {
  // let item_id;
  // if (acceptanceplan.acc_id) {
  //   item_id = acceptanceplan.acc_id;
  // }
  return `${acceptanceplan.id}`;
}
