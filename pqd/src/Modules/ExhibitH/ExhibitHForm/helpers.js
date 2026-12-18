import { AuthAPI } from 'lanl-weblogin-oauth2';

const blankValues = {
  calibration: '',
  clauses: {},
  doe: {
    qa_require: '',
    doe_qc_02d_comments: '',
  },
  ExH_Part1: {
    as_built: '',
    calibration: '',
    cert_analy: '',
    cert_calib: '',
    cert_conf: '',
    cmtr: '',
    dist_oem: '',
    eng_draw: '',
    hlr: '',
    insturc_test: '',
    item_mark: '',
    lanl_hold: '',
    manual_materials: '',
    nqa: '',
    oem: '',
    oem_spare: '',
    pqd_type: '',
    proj_qa_qc: '',
    qd_02_comments: '',
    qd_03_comments: '',
    qd_05_comments: '',
    qd_06_comments: '',
    qd_07_comments: '',
    qd_08_comments: '',
    qd_09_comments: '',
    qd_10_comments: '',
    qd_11_comments: '',
    qd_12_comments: '',
    qd_14_comments: '',
    qd_15_comments: '',
    qd_17_comments: '',
    qd_18_comments: '',
    qd_19_comments: '',
    qd_20_comments: '',
    pqd: '',
    req_qual: '',
    storage_req: '',
  },
  iesl: {
    activity: [{
      activity_witness: '',
    }],
    document: [{
      cgd_doc_details: '',
      cgd_doc_rev: '',
    }],
    ml: '',
    method_b: '',
    method_2: '',
    method_3: '',
    subcon: '',
    subcon_title: '',
  },
  lanl: {
    cgd_options: {
      Dedication: false,
      TechEval: false
    },
    eval_ded: '',
    proc_engin: '',
    lanl_qc_01d_comments: '',
    lanl_qc_02d_comments: '',
    lanl_qc_17_comments: '',
    lanl_qc_19_comments: '',
    lanl_qc_22_comments: '',
    ship_storage: '',
    software: '',
    subcon_cgd: '',
    supplier_facilities: '',
    supplier_manu: '',
    supplier_services: '',
    type_b: '',
    qa_require: ''
  },
  procurement_id: '',
  procurement_type: '',
  supplier_options: {
    Physical: false,
    Services: false,
    Software: false,
    Calibration: false,
    Construction: false,
  },
  supplier_qa_qc: '',
  tsme: {},
  pqd_type: '',
};

export const blankActivity = {
  activity_witness: '',
};

export const blankDocument = {
  cgd_doc_details: '',
  cgd_doc_rev: '',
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
  // assign the current user as TSME if authorized
  if (!record.tsme?.user && record?.locked) {
    initialValues.tsme = {
      user: {
        name: initialValues.tsme.name,
        group: initialValues.tsme.group,
        z_number: initialValues.tsme.z_number,
      },
      date: initialValues.updated,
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

export const tsme = (exH) => {
  return exH.tsme.user ? exH.tsme.user : exH.tsme;
};

export const tsmeReset = (values) => {
  if (values.tsme.user?.z_number !== AuthAPI.user.z_number) {
    values.tsme.user = AuthAPI.user;
  }
  return values.tsme;
};

export function selectClauses(clauses, values) {
  const clauseSetList = new Set();
  const clauseData = {};
  clauses.forEach((clause) => {
    // eslint-disable-next-line indent
  // IESL routes  ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

    // QL-1 Nuclear
    if (values.procurement_type === 'IESL' && values.pqd_type === 'QL-1') {
      // ML answered 'Yes' sub route for CGD
      if (values.iesl.ml === 'Yes' && clause.qc === 'CGD-QC-01') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
      if (values.iesl.method_2 === 'Yes' && clause.qc === 'CGD-QC-02' && values.iesl.ml === 'Yes') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
      if (values.iesl.method_3 === 'Yes' && clause.qc === 'CGD-QC-03' && values.iesl.ml === 'Yes') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      // ML answered 'No' sub route for IQV
      if (values.iesl.ml === 'No' && clause.qc === 'IQV-QC-01') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
      if (values.iesl.method_b === 'Yes' && clause.qc === 'IQV-QC-02' && values.iesl.ml === 'No') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }

    // QL-2 Enhanced
    if (values.procurement_type === 'IESL' && values.pqd_type === 'QL-2') {
      if (clause.qc === 'IQV-QC-01') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
      if (values.iesl.method_b === 'Yes' && clause.qc === 'IQV-QC-02') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }
    // eslint-disable-next-line indent
  // SD330 routes ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

    // QL-1 Nuclear
    if (values.procurement_type === 'SD330' && values.pqd_type === 'QL-1' &&
    (clause.qc === 'QL-1-QC-01B' ||
    clause.qc === 'QL-1-QC-02B' ||
    clause.qc === 'QL-1-QC-10' ||
    clause.qc === 'QL-1-QC-11')) {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }

    // QL-2 Enhanced
    if (values.procurement_type === 'SD330' && values.pqd_type === 'QL-2' &&
    (clause.qc === 'QL-2-QC-01B' ||
    clause.qc === 'QL-2-QC-02B' ||
    clause.qc === 'QL-2-QC-10' ||
    clause.qc === 'QL-2-QC-09')) {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }

    // QL-3 Standard
    if (values.procurement_type === 'SD330' && values.pqd_type === 'QL-3' && clause.qc === 'QL-3-QC-01B') {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }

    // eslint-disable-next-line indent
  // DOE routes ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

    // QL-1 Nuclear
    if (values.procurement_type === 'DOE' && values.pqd_type === 'QL-1' &&
    (clause.qc === 'QL-1-QC-01C' ||
    clause.qc === 'QL-1-QC-02C' ||
    clause.qc === 'QL-1-QC-10' ||
    clause.qc === 'QL-1-QC-11' ||
    clause.qc === 'QL-1-QC-21'
    )) {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }
    if (values.procurement_type === 'DOE' && values.pqd_type === 'QL-1') {
      if (values.supplier_options.Physical && clause.qc === 'QL-1-QC-09') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
      if (values.supplier_options.Physical && clause.qc === 'QL-1-QC-19') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
      if (values.doe.qa_require === 'Yes' && clause.qc === 'QL-1-QC-02D') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }

    // QL-2 Enhanced
    if (values.procurement_type === 'DOE' && values.pqd_type === 'QL-2' &&
    (clause.qc === 'QL-2-QC-01C' ||
    clause.qc === 'QL-2-QC-02C' ||
    clause.qc === 'QL-2-QC-09' ||
    clause.qc === 'QL-2-QC-10' ||
    clause.qc === 'QL-2-QC-18'
    )) {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }
    if (values.procurement_type === 'DOE' && values.pqd_type === 'QL-2') {
      if (values.ExH_Part1.oem === 'Yes' && clause.qc === 'QL-2-QC-08') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
      if (values.doe.qa_require === 'Yes' && clause.qc === 'QL-2-QC-02D') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
      if (values.supplier_options.Physical && clause.qc === 'QL-2-QC-16') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }

    // QL-3 Standard
    if (values.procurement_type === 'DOE' && values.pqd_type === 'QL-3' && clause.qc === 'QL-3-QC-01C') {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }
    if (values.procurement_type === 'DOE' && values.pqd_type === 'QL-3') {
      if (values.doe.qa_require === 'Yes' && clause.qc === 'QL-3-QC-01D') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }

    // eslint-disable-next-line indent
  // LANL routes ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

    // QL-1 Nuclear
    if (values.procurement_type === 'LANL' && values.pqd_type === 'QL-1' &&
      (clause.qc === 'QL-1-QC-01A' ||
      clause.qc === 'QL-1-QC-02A' ||
      clause.qc === 'QL-1-QC-05' ||
      clause.qc === 'QL-1-QC-06' ||
      clause.qc === 'QL-1-QC-07' ||
      clause.qc === 'QL-1-QC-10' ||
      clause.qc === 'QL-1-QC-11' ||
      clause.qc === 'QL-1-QC-13' ||
      clause.qc === 'QL-1-QC-20' ||
      clause.qc === 'QL-1-QC-21' ||
      clause.qc === 'QL-1-QC-22'
      )) {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }

    // If physical items are checked then clauses 12, 17, 18, and 27 are automatically applied
    if (values.procurement_type === 'LANL' && values.pqd_type === 'QL-1') {
      if (values.supplier_options.Physical && values.pqd_type === 'QL-1' && (
        clause.qc === 'QL-1-QC-12' ||
        clause.qc === 'QL-1-QC-17' ||
        clause.qc === 'QL-1-QC-18' ||
        clause.qc === 'QL-1-QC-27'
      )) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.supplier_options.Software && values.pqd_type === 'QL-1') {
        if (values.lanl.software === 'Yes' && (clause.qc === 'QL-1-QC-25' || clause.qc === 'QL-1-QC-15')) {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }
      }
    }

    // CGD = 'No' sub path

    if (values.procurement_type === 'LANL' && values.pqd_type === 'QL-1' && values.lanl.eval_ded === 'No') {

      // supplier_services = 'Yes' sub path
      if (values.lanl.supplier_services === 'Yes' && values.supplier_options.Services && !values.supplier_options.Physical && !values.supplier_options.Software &&
        (clause.qc === 'QL-1-QC-04' ||
        clause.qc === 'QL-1-QC-04A' ||
        clause.qc === 'QL-1-QC-08' ||
        clause.qc === 'QL-1-QC-08A' ||
        clause.qc === 'QD-20')) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.supplier_options.Physical || values.supplier_options.Software) {
        if (values.lanl.supplier_manu === 'LANL' &&
        (clause.qc === 'QL-1-QC-04' ||
        clause.qc === 'QL-1-QC-04A' ||
        clause.qc === 'QL-1-QC-08' ||
        clause.qc === 'QL-1-QC-08A' ||
        clause.qc === 'QD-20')) {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }

        // supplier_manu = 'Designs' sub path
        if (values.lanl.supplier_manu === 'Designs' && (
          clause.qc === 'QL-1-QC-03' ||
          clause.qc === 'QL-1-QC-04A' ||
          clause.qc === 'QL-1-QC-08'
        )) {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }

        // supplier_manu = 'Only' sub path
        if (values.lanl.supplier_manu === 'Only' && (
          clause.qc === 'QL-1-QC-03' ||
          clause.qc === 'QL-1-QC-04' ||
          clause.qc === 'QL-1-QC-04A' ||
          clause.qc === 'QL-1-QC-08' ||
          clause.qc === 'QL-1-QC-08A' ||
          clause.qc === 'QD-20'
        )) {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }

        if (values.lanl.qa_require === 'Yes' && clause.qc === 'QL-1-QC-02D') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }

        if (values.lanl.type_b === 'Yes' && clause.qc === 'QL-1-QC-02F') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }
      }

      if (values.lanl.proc_engin === 'Yes' && (clause.qc === 'QL-1-QC-03' || clause.qc === 'QL-1-QC-15') && values.supplier_options.Services) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }

    // CGD = 'Yes' sub path
    if (values.procurement_type === 'LANL' && values.pqd_type === 'QL-1') {
      if (values.lanl.eval_ded === 'Yes' &&
      (clause.qc === 'QL-1-QC-04' ||
      clause.qc === 'QL-1-QC-04A' ||
      clause.qc === 'QL-1-QC-08' ||
      clause.qc === 'QL-1-QC-08A'
      )) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }

    // cgd_options = 'Dedication' sub sub path
    if (values.procurement_type === 'LANL' && values.pqd_type === 'QL-1' && values.lanl.eval_ded === 'Yes') {
      if (values.lanl.cgd_options?.Dedication && (clause.qc === 'QL-1-QC-24' || clause.qc === 'QD-20')) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.lanl.cgd_options?.Dedication &&
        (clause.qc === 'QL-1-QC-14' ||
          clause.qc === 'QL-1-QC-15' ||
          clause.qc === 'QL-1-QC-16')) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      // cgd_options = 'TechEval' sub sub path
      if (values.lanl.cgd_options?.TechEval && (clause.qc === 'QL-1-QC-03' || clause.qc === 'QL-1-QC-26' || clause.qc === 'QD-21')) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }

    // Exhibit-H LANL Nuclear Pathway
    if (values.procurement_type === 'LANL' && values.pqd_type === 'QL-1') {
      if (values.supplier_options.Physical && clause.qc === 'QL-1-QC-09') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.hlr === 'Yes' && clause.qc === 'QL-1-QC-15') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.nqa === 'Yes' && clause.qc === 'QL-1-QC-23') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.calibration === 'Yes' && clause.qc === 'QL-1-QC-02E') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.supplier_options.Physical && clause.qc === 'QL-1-QC-19') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }

    // QL-2 Enhanced

    // Calibration = 'Yes' sub path
    if (values.supplier_options.Calibration && (clause.qc === 'QD-12' || clause.qc === 'QL-2-QC-01A' || clause.qc === 'QL-2-QC-02E')) {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }

    // Calibration = 'No' sub path
    if (values.procurement_type === 'LANL' && values.pqd_type === 'QL-2' && !values.supplier_options.Calibration &&
    (clause.qc === 'QL-2-QC-01A' ||
    clause.qc === 'QL-2-QC-02A' ||
    clause.qc === 'QL-2-QC-04' ||
    clause.qc === 'QL-2-QC-05' ||
    clause.qc === 'QL-2-QC-06' ||
    clause.qc === 'QL-2-QC-07' ||
    clause.qc === 'QL-2-QC-09' ||
    clause.qc === 'QL-2-QC-10' ||
    clause.qc === 'QL-2-QC-12' ||
    clause.qc === 'QL-2-QC-17' ||
    clause.qc === 'QL-2-QC-18' ||
    clause.qc === 'QL-2-QC-19' ||
    clause.qc === 'QL-2-QC-20'
    )) {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }

    if (values.procurement_type === 'LANL' && values.pqd_type === 'QL-2' && !values.supplier_options.Calibration) {

      if (values.supplier_options.Physical &&
      (clause.qc === 'QL-2-QC-11' || clause.qc === 'QL-2-QC-15' || clause.qc === 'QL-2-QC-22')) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.lanl.qa_require === 'Yes' && clause.qc === 'QL-2-QC-02D') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.supplier_options.Services && values.lanl.proc_engin === 'Yes' && clause.qc === 'QL-2-QC-03') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.lanl.software === 'Yes' && values.supplier_options.Software && clause.qc === 'QL-2-QC-21') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.insturc_test === 'Yes' && values.pqd_type !== 'QL-3' && clause.qc === 'QL-2-QC-13') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.hlr === 'Yes' && clause.qc === 'QL-2-QC-13') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.oem === 'Yes' && clause.qc === 'QL-2-QC-08') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.calibration === 'Yes' && clause.qc === 'QL-2-QC-02E') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (clause.qc === 'QL-2-QC-16' && values.supplier_options.Physical) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.lanl.type_b === 'Yes' && clause.qc === 'QL-2-QC-02F') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }

    // QL-3 Standard
    if (values.procurement_type === 'LANL' && values.pqd_type === 'QL-3' && clause.qc === 'QL-3-QC-01A') {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }

    if (values.procurement_type === 'LANL' && values.pqd_type === 'QL-3') {
      if (values.lanl.qa_require === 'Yes' && clause.qc === 'QL-3-QC-01D') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
      if (values.lanl.proc_engin === 'Yes' && clause.qc === 'QL-3-QC-02') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
      if (values.lanl.software === 'Yes' && clause.qc === 'QL-3-QC-03') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }

    // QL-3 && Construction check special case all input auto filled
    if (
      values.pqd_type === 'QL-3' &&
        values.supplier_options.Construction &&
        (clause.qc === 'QD-13A' ||
          clause.qc === 'QD-15' ||
          clause.qc === 'QD-19' ||
          clause.qc === 'QD-23')
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }

    // Exhibit H Part 1 all routes ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

    // QDs if statements left in numeric order with some redudant outer if statement logic for easier maintainability
    if (values.procurement_type === 'LANL' || values.procurement_type === 'DOE') {

      if (!values.supplier_options.Software &&
        !values.supplier_options.Services &&
        values.supplier_options.Physical &&
        clause.qc === 'QD-01' &&
        values.pqd_type === 'QL-1' &&
        (values.procurement_type === 'LANL' ||
        (values.procurement_type === 'DOE' && values.ExH_Part1.cert_conf === 'Yes'))) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.insturc_test === 'Yes' && clause.qc === 'QD-02') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.insturc_test === 'Yes' && clause.qc === 'QD-04' && values.pqd_type !== 'QL-3') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.insturc_test === 'Yes' && values.ExH_Part1.cert_calib === 'Yes' && clause.qc === 'QD-04' && values.pqd_type === 'QL-3') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.insturc_test === 'Yes' && values.pqd_type === 'QL-1' &&
        (clause.qc === 'QL-1-QC-14' || clause.qc === 'QL-1-QC-15' || clause.qc === 'QL-1-QC-16')
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.insturc_test === 'Yes' &&
        clause.qc === 'QL-2-QC-14' && values.pqd_type === 'QL-2'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (
        values.ExH_Part1.eng_draw === 'Yes' &&
        clause.qc === 'QD-03' &&
        (values.supplier_options.Services ||
          values.supplier_options.Construction ||
          values.supplier_options.Physical)
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      // ExH Part 1 questions when physical items are checked
      if (values.supplier_options.Physical) {
        if (values.ExH_Part1.cmtr === 'Yes' && clause.qc === 'QD-05') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }

        if (values.ExH_Part1.storage_req === 'Yes' && clause.qc === 'QD-06') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }

        if (values.ExH_Part1.hlr === 'Yes' && clause.qc === 'QD-07') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }

        if (values.ExH_Part1.item_mark === 'Yes' && clause.qc === 'QD-08') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }
      }

      if (values.ExH_Part1.lanl_hold === 'Yes' && clause.qc === 'QD-09') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      if (values.ExH_Part1.nqa === 'Yes' && values.supplier_options.Services && values.pqd_type === 'QL-1' && clause.qc === 'QD-10') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      // ExH Part 1 questions when physical items OR Software are checked
      if (values.supplier_options.Physical || values.supplier_options.Software) {
        if (values.ExH_Part1.oem === 'Yes' && clause.qc === 'QD-11') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }
      }

      if (values.ExH_Part1.calibration === 'Yes' && clause.qc === 'QD-12') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      // ExH Part 1 questions when physical items are checked
      if (values.supplier_options.Physical) {
        if (clause.qc === 'QD-13' || clause.qc === 'QD-23') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }
      }

      if (values.ExH_Part1.proj_qa_qc === 'Yes' && clause.qc === 'QD-14') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      // ExH Part 1 questions when physical items are checked
      if (values.supplier_options.Physical) {
        if (values.ExH_Part1.oem_spare === 'Yes' && clause.qc === 'QD-15') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }

        if (values.ExH_Part1.as_built === 'Yes' && clause.qc === 'QD-16') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }
      }

      if (values.ExH_Part1.req_qual === 'Yes' && clause.qc === 'QD-17') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }

      // ExH Part 1 questions when physical items are checked
      if (values.supplier_options.Physical) {
        if (values.ExH_Part1.cert_analy === 'Yes' && clause.qc === 'QD-18') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }
      }

      // ExH Part 1 questions when physical items OR Software are checked
      if (values.supplier_options.Physical || values.supplier_options.Software) {
        if (values.ExH_Part1.manual_materials === 'Yes' && clause.qc === 'QD-19') {
          clauseSetList.add(clause);
          clauseData[clause.id] = true;
        }
      }

      if (values.pqd_type !== 'QL-3' && (values.ExH_Part1.cmtr === 'Yes' || values.ExH_Part1.storage_req === 'Yes') &&
     clause.qc === 'QD-22') {
        clauseSetList.add(clause);
        clauseData[clause.id] = true;
      }
    }
    if (values.procurement_type === 'SD330' && values.supplier_qa_qc === 'Yes' && clause.qc === 'QD-14') {
      clauseSetList.add(clause);
      clauseData[clause.id] = true;
    }
  });

  const selectedClauses = Array.from(clauseSetList);
  return { selectedClauses, clauseData };
}
/**
 * Takes and entry and returns it's Link ID
 * @param {Object} entry A PQD Entry
 * @returns The PQD ID into one view
 */
export function getLinkId(Exbibit_H) {
  let item_id;
  if (Exbibit_H.id) {
    item_id = Exbibit_H.id;
  }
  return item_id;
}

export function getDisplayId(Exbibit_H) {
  let item_id;
  if (Exbibit_H?.id) {
    item_id = Exbibit_H?.id;
  }
  return `${item_id}      Rev ${Exbibit_H?.__v || 0}`;
}
