import { AuthAPI } from 'lanl-weblogin-oauth2';
import { IS_F2033_EDITOR, IS_SME } from '../../../utils/helpers';
import isEmpty from 'lodash.isempty';

export const blankValues = {
  description: '',
  es_software: {
    engin_services: false
  },
  general_criteria: {
    // non-LTCC type options
    facility_Hazard: false,
    mef_: false,
    NA: false,
    nuclear_Safety: false,
    nuclear_Facilities: false,
    nuclear_Facilities3: false,
    radiation_Protection: false,
    // LTCC type options
    Firmware: false,
    General: false,
    Licenses: false,
    Services: false,
    System: false,
    Tools: false,
    Weapon: false,
  },
  general_criteria_comments: '',
  isCompleted: false,
  isRev: false,
  legacy: 'No',
  legacyCompleted: 'No',
  locked: false,
  ltcc: false,
  not_ltcc: {
    building_tas: [],
    fod: {
      IF: false,
      LANSCE: false,
      STO: false,
      TA55: false,
      UI: false,
      WFO: false,
    },
    sd_use: '',
    sd_where: '',
    sd_org: '',
    sqa: '',
    software_designation: '',
    software_criteria: {
      SSS1: false,
      SSS2: false,
      SHADS1: false,
      SHADS2: false,
      SMACS1: false,
      SMACS2: false,
      RS1: false,
      RS2: false,
      NA: false,
    },
    software_criteria_comments: '',
    software_risk: {
      SRL1a: false,
      SRL1b: false,
      SRL2a: false,
      SRL2b: false,
      SRL1c: false,
      SRL1d: false,
      SRL1e: false,
      SRL2c: false,
      SRL3a: false,
      SRL3b: false,
      SRL3c: false,
      SRL3d: false,
    },
    srl_comments: '',
    esm_software_id: '',
    esm_management_level: '',
    esm_ssc_status: '',
  },
  p1040: '',
  rejected: false,
  rejected_by: '',
  rejection_reason: '',
  revision_history: [],
  revertRecord: false,
  reassignedSME: false,
  rlm: {
    date: '',
    invalid_reason: '',
    status: 'unassigned',
    user: {
      z_number: '',
      name: '',
      group: '',
    },
    valid_2033: ''
  },
  rfp: 'No',
  save_only_rev: false,
  sme: {
    date: '',
    invalid_reason: '',
    status: 'unassigned',
    user: {
      z_number: '',
      name: '',
      group: '',
    },
    valid_2033: ''
  },
  software_name: '',
  softwareowner: {
    date: '',
    status: 'unassigned',
    user: {
      z_number: '',
      name: '',
      group: '',
    },
  },
  software_state: '',
  software_type: '',
  srl: '',
  status: '',
  ulda: {
    date: '',
    invalid_reason: '',
    status: 'unassigned',
    user: {
      z_number: '',
      name: '',
      group: '',
    },
    valid_2033: ''
  },
  ulda_type: '',
  isULDA: false,
  version: '',
  deleted: '',
};

/**
 * Builds out a form {} from the record in any state
 * @param {{}} record The Form 2033 record as it stands
 */
export function initializeForm(record = {}) {
  // start with the blank form and override with anything in the record
  const initialValues = {
    ...blankValues,
    ...record,
  };

  /**
 * This is important! MUI v5 defaults to ['on'] when checked
 * this additional definition and spread of the default values and record
 * is what allows for new field to be picked up and have its value be a boolean
 * initialValues spread above doesn't capture it
 */
  initialValues.not_ltcc.software_risk = {
    ...blankValues.not_ltcc.software_risk,
    ...record?.not_ltcc?.software_risk,
  };

  // Apply sme to SQA SME signature block without assigned status
  if (
    IS_SME() &&
    initialValues.status === 'SME Reviewing' &&
    AuthAPI.user.z_number !== initialValues.sme?.user?.z_number) {
    initialValues.sme = {
      ...initialValues.sme,
      user: AuthAPI.user,
    };
  }

  if (isEmpty(initialValues.rlm.user.z_number) && !IS_F2033_EDITOR()) {
    initialValues.rlm.user = AuthAPI.user.rlm;
  } else if (isEmpty(initialValues.rlm.user.z_number) && IS_F2033_EDITOR()) {
    initialValues.rlm.user = AuthAPI.user;
  }

  if (isEmpty(initialValues.softwareowner.user.z_number)) {
    initialValues.softwareowner.user = AuthAPI.user;
  }

  initialValues.user = AuthAPI.user;

  return initialValues;
}

export function softwareGrading(values) {
  if (values.rfp === 'Yes') {
    values.ltcc = true;
  }
  if (
    Object.keys(values.general_criteria).some(
      (key) => values?.general_criteria[key]
    ) &&
    !values.general_criteria.NA && Object.keys(values.general_criteria).filter((key) => /_/.test(key)).every(
      (key) => !values?.general_criteria[key]
    )
  ) {
    values.ltcc = true;
    values.software_type = 'LTCC';
  }
  if (
    values.general_criteria.NA ||
    Object.keys(values.general_criteria).some(
      (key) => values.general_criteria[key] && /_/.test(key)
    ) ||
    Object.values(values.general_criteria).every((value) => !value)
  ) {
    values.ltcc = false;

    if (
      values.not_ltcc.software_criteria?.SSS1 ||
      values.not_ltcc.software_criteria?.SSS2 ||
      values.not_ltcc.software_criteria?.SHADS1 ||
      values.not_ltcc.software_criteria?.SHADS2 ||
      values.not_ltcc.software_criteria?.SMACS1 ||
      values.not_ltcc.software_criteria?.SMACS2
    ) {
      values.software_type = 'SS';
    } else if (
      values.not_ltcc.software_criteria?.RS1 ||
      values.not_ltcc.software_criteria?.RS2
    ) {
      values.software_type = 'RS';
    } else if (values.not_ltcc.software_criteria?.NA) {
      values.software_type = 'CC';
    } else {
      values.software_type = '';
    }
  }
}

export function smeReassignment(values) {
  // Apply sme to SQA SME signature block without assigned status
  if (
    IS_SME() &&
    values.sme?.user?.z_number === '' &&
    values.status === 'SME Reviewing' &&
    values.isCompleted
  ) {
    values.sme = {
      ...values.sme,
      user: AuthAPI.user,
    };
  }
}

export const softwareGradeSummary = (form2033) => {
  const softwareGrade = [];
  const softwareTypeMap = {
    SS: 'SS',
    SSS: 'SS',
    SHADS: 'SS',
    SMACS: 'SS',
    RS: 'RS',
    CC: 'CC'
  };
  if (!form2033.ltcc) {
    if (form2033.not_ltcc?.sqa === 'P1040') {
      softwareGrade.push('P1040');
      softwareGrade.push(softwareTypeMap[form2033.software_type]);
      softwareGrade.push(form2033.not_ltcc?.software_designation);
      softwareGrade.push(
        form2033.srl === 'No SRL' ? 'No SRL' : `SRL ${form2033.srl}`
      );
      return softwareGrade.filter((v) => v !== '' && v).join(', ');
    }
    if (form2033.not_ltcc?.sqa === 'STD_342') {
      softwareGrade.push('ESM C21');
      softwareGrade.push(form2033.not_ltcc?.esm_management_level);
      softwareGrade.push(form2033.not_ltcc?.software_designation);
      softwareGrade.push(form2033.not_ltcc?.esm_ssc_status);
      return softwareGrade.filter((v) => v !== '').join(', ');
    }
  }

  if (form2033.ltcc) {
    softwareGrade.push('P1040');
    softwareGrade.push('LTCC');
    return softwareGrade.filter((v) => v !== '').join(', ');
  }
};

export function disableLastCheckbox(values, locks) {
  if (Object.values(values).some((value) => value === true) && !values?.NA) {
    return true;
  }
  return locks;
}

export function printRevHistory(revHistory, __v) {
  revHistory = [...revHistory]?.reverse();
  revHistory = revHistory?.filter(
    (rev, i) => revHistory.length - i >= rev.revNum && rev.revNum === __v
  );
  let revCount = 0;
  revHistory?.forEach((rev) => {
    if (rev.revNum === __v) {
      revCount += 1;
    }
  });
  return (revHistory.length === 1 && revCount > 1) || __v === 0
    ? revHistory
    : revHistory.slice(0, -1);
}

export function getLocks(values) {
  return {
    form: values.locked,
    softwareowner: values.softwareowner.status === 'approved',
    rlm: values.rlm.status === 'approved',
    ulda: values.ulda.status === 'approved',
    sme: values.sme.status === 'approved',
  };
}

/**
 * Takes and entry and returns it's Link ID
 * @param {{}} entry A PQD Entry
 * @returns The PQD ID into one view
 */
export function getLinkId(Form2033) {
  let item_id;
  if (Form2033.id) {
    item_id = Form2033.id;
  }
  return item_id;
}

export function getDisplayId(Form2033) {
  let item_id;
  if (Form2033?.id) {
    item_id = Form2033?.id;
  }
  return `${item_id}      Rev ${Form2033?.__v || 0}`;
}

export function softwareRisk(values) {
  if (values.ltcc) {
    values.srl = 'No SRL';
  }
  if (
    values.software_type !== '' &&
    values.software_type !== 'CC' &&
    !values.ltcc
  ) {
    if (
      values.not_ltcc.software_risk?.SRL1a ||
      values.not_ltcc.software_risk?.SRL1b ||
      values.not_ltcc.software_risk?.SRL1c ||
      values.not_ltcc.software_risk?.SRL1d ||
      values.not_ltcc.software_risk?.SRL1e
    ) {
      values.srl = '1';
    } else if (
      values.not_ltcc.software_risk?.SRL2a ||
      values.not_ltcc.software_risk?.SRL2b ||
      values.not_ltcc.software_risk?.SRL2c
    ) {
      values.srl = '2';
    } else if (
      values.not_ltcc.software_risk?.SRL3a ||
      values.not_ltcc.software_risk?.SRL3b ||
      values.not_ltcc.software_risk?.SRL3c ||
      values.not_ltcc.software_risk?.SRL3d
    ) {
      values.srl = '3';
    }
  } else {
    values.srl = 'No SRL';
  }
}

export function resetForm(values) {
  if (values.ltcc) {
    values.not_ltcc = {
      building_tas: [],
      fod: {
        IF: false,
        LANSCE: false,
        STO: false,
        TA55: false,
        UI: false,
        WFO: false,
      },
      sd_use: '',
      sd_where: '',
      sd_org: '',
      sqa: '',
      software_designation: '',
      software_criteria: {
        SSS1: false,
        SSS2: false,
        SHADS1: false,
        SHADS2: false,
        SMACS1: false,
        SMACS2: false,
        RS1: false,
        RS2: false,
        NA: false,
      },
      software_criteria_comments: '',
      software_risk: {
        SRL1a: false,
        SRL1b: false,
        SRL2a: false,
        SRL2b: false,
        SRL1c: false,
        SRL1d: false,
        SRL1e: false,
        SRL2c: false,
        SRL3a: false,
        SRL3b: false,
        SRL3c: false,
      },
      srl_comments: '',
      esm_software_id: '',
      esm_management_level: '',
      esm_ssc_status: '',
    };
  }
  if (!values.ltcc) {
    if (values.not_ltcc.sqa === 'P1040') {
      values.not_ltcc.esm_software_id = '';
      values.not_ltcc.esm_management_level = '';
      values.not_ltcc.esm_ssc_status = '';
    };
    if (
      (values.not_ltcc.sqa === 'STD_342' &&
        (values.not_ltcc.software_designation === 'Configurable' ||
          values.not_ltcc.software_designation === 'Non-configurable')) ||
      (values.not_ltcc.sqa === 'P1040' &&
        values.not_ltcc.software_designation === 'Non-configurable')
    ) {
      values.not_ltcc.software_designation = '';
    }
    if (values.software_type === 'RS' || values.software_type === 'CC') {
      values.not_ltcc.fod = {
        IF: false,
        LANSCE: false,
        STO: false,
        TA55: false,
        UI: false,
        WFO: false,
      };
      values.not_ltcc.building_tas = [];
    }
    if (values.not_ltcc.software_criteria.NA) {
      values.not_ltcc.software_risk = {
        SRL1a: false,
        SRL1b: false,
        SRL2a: false,
        SRL2b: false,
        SRL1c: false,
        SRL1d: false,
        SRL1e: false,
        SRL2c: false,
        SRL3a: false,
        SRL3b: false,
        SRL3c: false,
      };
    }
    if (!values.isULDA) {
      values.ulda = {
        date: '',
        invalid_reason: '',
        status: 'unassigned',
        user: {
          z_number: '',
          name: '',
          group: '',
        },
        valid_2033: ''
      };
      values.ulda_type = '';
    }
  }
}
