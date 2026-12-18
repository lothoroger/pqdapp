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
    item_proc: '',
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
    activity: [
      {
        activity_witness: '',
      },
    ],
    document: [
      {
        cgd_doc_details: '',
        cgd_doc_rev: '',
      },
    ],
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
      TechEval: false,
    },
    eval_ded: '',
    proc_engin: '',
    proc_items: '',
    proc_software: '',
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
    qa_require: '',
  },
  masterExH: false,
  masterExHId: '',
  masterExHQNR: {
    multiLevel: false,
    owning_org_comments: '',
    pqd_type: {
      'QL-1': false,
      'QL-2': false,
      'QL-3': false,
    },
    sow_comments: '',
    supplier: '',
    supplier_comments: '',
    task_order_release: '',
  },
  procurement_id: '',
  procurement_type: '',
  release: false,
  supplier_options: {
    Physical: false,
    Services: false,
    Software: false,
    Calibration: false,
    Contruction: false,
  },
  supplier_qa_qc: '',
  task_order_releases: [],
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
      status: 'approved',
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

export const clauseHandler = (
  selectedClauses,
  savedClauses,
  initialValues,
  values
) => {
  if (
    (initialValues?.masterExH && initialValues.id && initialValues.locked) ||
    initialValues?.masterExHId
  ) {
    return Object.values(savedClauses);
  }
  if (values?.release) {
    return selectClauses(Object.values(savedClauses), values);
  }
  if (!initialValues?.masterExH || !values?.release) {
    return selectedClauses;
  }
};

export const masterExHQuestionFilter = (initialValues, name) => {
  // Splitting the names that are passed to account for different nesting
  const nameParts = name.split('.');

  // value applies the nameParts such that it never returns
  // the undefine value for each field that is passed in
  const value =
    initialValues[nameParts[0]]?.[nameParts[1]] || initialValues[nameParts[0]];

  // if the form is unlocked and it is a Task order release and the value is 'No'
  // return false to hide that question
  if (
    !initialValues.locked &&
    value === 'No' &&
    (initialValues.release || initialValues.masterExHId)
  ) {
    return false;
  }
  // In all other cases return true such that all questions are shown
  return true;
};

// This can handle strings or arrays of QL level(s)
// We use this function to allow for multi-level displaying
// We also use the inverse !masterMultiLevelQLExpection() of this function to negate duplicates
export const masterMultiLevelQLExpection = (values, ql_lvl) => {
  // This will short circuit if release is true or masterExH is false for normal behavior
  // will return false by default
  if (values.masterExH && !values.release) {
    // one or all can be checked in array case
    if (Array.isArray(ql_lvl)) {
      return ql_lvl.some((ql_lvl) => values.masterExHQNR?.pqd_type[ql_lvl]);
    }
    return values.masterExHQNR?.pqd_type[ql_lvl];
  }
  return false;
};

// handles multi & single level masters. When release is false && masterExH is true
export const setMasterQL_Level = (values) => {
  const masterQL_Level = Object.keys(values?.masterExHQNR.pqd_type).filter(
    (key) => values?.masterExHQNR?.pqd_type[key]
  );
  if (!values.release && values.masterExH) {
    // When single we set the pqd_type to that selection and multiLevel is set to false
    // This allow for single level masters to function identically to regular ExHs
    if (masterQL_Level?.length === 1) {
      values.pqd_type = masterQL_Level[0];
      values.masterExHQNR.multiLevel = false;
    // When multi we set the pqd_type to empty string and multiLevel is set to true
    } else {
      values.pqd_type = '';
      values.masterExHQNR.multiLevel = true;
    }
  }
};

export function selectClauses(clauses, values) {
  const clauseSetList = new Set();
  const clauseData = {};
  clauses.forEach((clause) => {
    // ***ALL QL levels now have master multi-level expection in every if statement***
    // ***The expection will short circuit when ever release becomes true***
    // ***This will result in regular single level ExH behavior for master and ExH***

    // Unapproved IESL paths ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
    // Field legend
    // pqd_type = QL level
    // procurement_type = 'IESL' = Subcontractor will use un-approved QA Program
    // (i.e., not listed on the IESL)
    // ML = Does the procurement include ML-1 or ML-2 items/services?
    // method_2 = Does the Technical Evaluation and Acceptance Plan (TEAP) use Method 2...
    // method_3 = Does the Technical Evaluation and Acceptance Plan (TEAP) use Method 3, ...
    // method_b = Does the Item/Service Quality Verification Plan use Method B, ...

    // QL-1 Nuclear is selected, main path -----------------------------------------------------------
    if (
      // procurement type = IESL means "Subcontractor will use un-approved QA Program"
      values.procurement_type === 'IESL' &&
      (values.pqd_type === 'QL-1' ||
        (values.masterExHQNR.pqd_type['QL-1'] && !values.release))
    ) {
      // ML ( ML-1 or ML-2 ) answered 'Yes' sub path for CGD ==========================================
      if (values.iesl.ml === 'Yes' && clause.qc === 'CGD-QC-01') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // Method 2 answered 'Yes'
      if (
        values.iesl.method_2 === 'Yes' &&
        clause.qc === 'CGD-QC-02' &&
        values.iesl.ml === 'Yes'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      if (
        // Method 3 answered 'Yes'
        values.iesl.method_3 === 'Yes' &&
        clause.qc === 'CGD-QC-03' &&
        values.iesl.ml === 'Yes'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }

      // ML ( ML-1 or ML-2 ) answered 'No' sub path for IQV ========================================
      if (values.iesl.ml === 'No' && clause.qc === 'IQV-QC-01') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // Method b answered 'Yes' && ML answer 'No'
      if (
        values.iesl.method_b === 'Yes' &&
        clause.qc === 'IQV-QC-02' &&
        values.iesl.ml === 'No'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }

    // QL-2 Enhanced main path ---------------------------------------------------------------------
    if (
      values.procurement_type === 'IESL' &&
      (values.pqd_type === 'QL-2' ||
        (values.masterExHQNR.pqd_type['QL-2'] && !values.release))
    ) {
      if (clause.qc === 'IQV-QC-01') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      if (values.iesl.method_b === 'Yes' && clause.qc === 'IQV-QC-02') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }
    // SD330 routes +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
    // Field Legned
    // procurement_type = 'SD330' = Subcontractor will use LANL's QA Program (SD330)

    // QL-1 Nuclear main path -----------------------------------------------------------------------
    if (
      values.procurement_type === 'SD330' &&
      (values.pqd_type === 'QL-1' ||
        (values.masterExHQNR.pqd_type['QL-1'] && !values.release)) &&
      (clause.qc === 'QL-1-QC-01B' ||
        clause.qc === 'QL-1-QC-02B' ||
        clause.qc === 'QL-1-QC-10' ||
        clause.qc === 'QL-1-QC-11')
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }

    // QL-2 Enhanced main path ----------------------------------------------------------------------
    if (
      values.procurement_type === 'SD330' &&
      (values.pqd_type === 'QL-2' ||
        (values.masterExHQNR.pqd_type['QL-2'] && !values.release)) &&
      (clause.qc === 'QL-2-QC-01B' ||
        clause.qc === 'QL-2-QC-02B' ||
        clause.qc === 'QL-2-QC-10' ||
        clause.qc === 'QL-2-QC-09')
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }

    // QL-3 Standard main path -----------------------------------------------------------------------
    if (
      values.procurement_type === 'SD330' &&
      (values.pqd_type === 'QL-3' ||
        (values.masterExHQNR.pqd_type['QL-3'] && !values.release)) &&
      clause.qc === 'QL-3-QC-01B'
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }

    // DOE approved paths +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
    // Field legend
    // pqd_type = QL level
    // procurement_type = 'DOE' = Subcontractor will use DOE approved QA Program (
    // values.supplier_options.Physical = Subcontractor will provide physical items is checked
    // ExH Part one item_proc has no question, is set to 'Yes' when phyiscal items is checked
    // qa_require = Will subcontractor be required to implement QA program... DOE O 414.1D,
    // or NQA-1-2008/1a-2009?

    // QL-1 Nuclear main path ----------------------------------------------------------------------
    if (
      values.procurement_type === 'DOE' &&
      (values.pqd_type === 'QL-1' ||
        (values.masterExHQNR.pqd_type['QL-1'] && !values.release)) &&
      (clause.qc === 'QL-1-QC-01C' ||
        clause.qc === 'QL-1-QC-02C' ||
        clause.qc === 'QL-1-QC-10' ||
        clause.qc === 'QL-1-QC-11' ||
        clause.qc === 'QL-1-QC-21')
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }
    if (
      values.procurement_type === 'DOE' &&
      (values.pqd_type === 'QL-1' ||
        (values.masterExHQNR.pqd_type['QL-1'] && !values.release))
    ) {
      if (values.supplier_options.Physical && clause.qc === 'QL-1-QC-09') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // item_proc has no question is set to 'Yes' when phyiscal items is checked
      if (values.ExH_Part1.item_proc === 'Yes' && clause.qc === 'QL-1-QC-19') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // qa_require = Will subcontractor be required to implement QA program... DOE O 414.1D,
      // or NQA-1-2008/1a-2009?
      if (values.doe.qa_require === 'Yes' && clause.qc === 'QL-1-QC-02D') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }

    // QL-2 Enhanced main path ----------------------------------------------------------------------
    if (
      values.procurement_type === 'DOE' &&
      (values.pqd_type === 'QL-2' ||
        (values.masterExHQNR.pqd_type['QL-2'] && !values.release)) &&
      (clause.qc === 'QL-2-QC-01C' ||
        clause.qc === 'QL-2-QC-02C' ||
        clause.qc === 'QL-2-QC-09' ||
        clause.qc === 'QL-2-QC-10' ||
        clause.qc === 'QL-2-QC-18')
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }
    if (
      values.procurement_type === 'DOE' &&
      (values.pqd_type === 'QL-2' ||
        (values.masterExHQNR.pqd_type['QL-2'] && !values.release))
    ) {
      // oem = QD-11 Is a Certification Document other than an NQA-1 Certificate of Conformance
      // required to be provided?
      if (values.ExH_Part1.oem === 'Yes' && clause.qc === 'QL-2-QC-08') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // qa_require = Will subcontractor be required to implement QA program... DOE O 414.1D,
      // or NQA-1-2008/1a-2009?
      if (values.doe.qa_require === 'Yes' && clause.qc === 'QL-2-QC-02D') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // item_proc has no question is set to 'Yes' when phyiscal items is checked
      if (values.ExH_Part1.item_proc === 'Yes' && clause.qc === 'QL-2-QC-16') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }

    // QL-3 Standard main path ----------------------------------------------------------------------
    if (
      values.procurement_type === 'DOE' &&
      (values.pqd_type === 'QL-3' ||
        (values.masterExHQNR.pqd_type['QL-3'] && !values.release)) &&
      clause.qc === 'QL-3-QC-01C'
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }
    if (
      values.procurement_type === 'DOE' &&
      (values.pqd_type === 'QL-3' ||
        (values.masterExHQNR.pqd_type['QL-3'] && !values.release))
    ) {
      // qa_require = Will subcontractor be required to implement QA program... DOE O 414.1D,
      // or NQA-1-2008/1a-2009?
      if (values.doe.qa_require === 'Yes' && clause.qc === 'QL-3-QC-01D') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }

    // LANL routes +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
    // Field legend
    // pqd_type = QL level
    // procurement_type = 'LANL' = Subcontractor will use LANL approved QA Program (i.e., IESL listed)
    // supplier_options.Physical = Subcontractor will provide physical items is checked
    // supplier_options.Services = Subcontractor will provide Services is checked
    // supplier_options.Software = Subcontractor will provide Services is checked
    // proc_software has no question is set to 'Yes' when phyiscal items is checked
    // software has no question is set to 'Yes' when phyiscal items is checked

    // QL-1 Nuclear main path -----------------------------------------------------------------------
    if (
      values.procurement_type === 'LANL' &&
      (values.pqd_type === 'QL-1' ||
        (values.masterExHQNR.pqd_type['QL-1'] && !values.release)) &&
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
        clause.qc === 'QL-1-QC-22')
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }

    // If physical items are checked then clauses QD-12, 17, 18, and 27 are automatically applied
    if (
      values.procurement_type === 'LANL' &&
      (values.pqd_type === 'QL-1' ||
        (values.masterExHQNR.pqd_type['QL-1'] && !values.release))
    ) {
      if (
        values.supplier_options.Physical &&
        (values.pqd_type === 'QL-1' ||
          (values.masterExHQNR.pqd_type['QL-1'] && !values.release))
      ) {
        // proc_software has no question is set to 'Yes' when phyiscal items is checked
        if (
          values.lanl.proc_software === 'Yes' &&
          (clause.qc === 'QL-1-QC-12' ||
            clause.qc === 'QL-1-QC-17' ||
            clause.qc === 'QL-1-QC-18' ||
            clause.qc === 'QL-1-QC-27')
        ) {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
      }

      if (
        values.supplier_options.Software &&
        (values.pqd_type === 'QL-1' ||
          (values.masterExHQNR.pqd_type['QL-1'] && !values.release))
      ) {
        // software has no question is set to 'Yes' when Software items is checked
        if (
          values.lanl.software === 'Yes' &&
          (clause.qc === 'QL-1-QC-25' || clause.qc === 'QL-1-QC-15')
        ) {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
      }
    }

    // eval_ded = 'No' sub path ======================================================================
    // Field Legend
    // eval_ded = Will the subcontractor perform a Technical Evaluation and/or Dedication as part of a...
    // supplier_manu = Select one (Supplier types are described in P841-1 and assigned on the IESL)
    //   when supplier_manu = 'LANL' = ...(Supplier type: OEM Subtype 1)
    //   when supplier_manu = 'Designs' = ...(Supplier type: OEM Subtype 2)
    //   when supplier_manu = 'Only' = ...(Supplier type: Distributor)
    // qa_require = Will subcontractor be required to implement QA program... DOE O 414.1D,
    // or NQA-1-2008/1a-2009?
    // type_b = Will the subcontractor manufacture Type B...

    if (
      values.procurement_type === 'LANL' &&
      (values.pqd_type === 'QL-1' ||
        (values.masterExHQNR.pqd_type['QL-1'] && !values.release)) &&
      values.lanl.eval_ded === 'No'
    ) {
      // supplier_services = 'Yes' sub sub path =======================================================
      // supplier_services = Will subcontractor only provide services?
      // !values.supplier_options.Physical = Physical item NOT checked
      // !values.supplier_options.Software = Software item NOT checked
      if (
        values.lanl.supplier_services === 'Yes' &&
        values.supplier_options.Services &&
        !values.supplier_options.Physical &&
        !values.supplier_options.Software &&
        (clause.qc === 'QL-1-QC-04' ||
          clause.qc === 'QL-1-QC-04A' ||
          clause.qc === 'QL-1-QC-08' ||
          clause.qc === 'QL-1-QC-08A' ||
          clause.qc === 'QD-20')
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }

      if (
        values.supplier_options.Physical ||
        values.supplier_options.Software
      ) {
        // when supplier_manu = 'LANL' = ...(Supplier type: OEM Subtype 1)
        if (
          values.lanl.supplier_manu === 'LANL' &&
          (clause.qc === 'QL-1-QC-04' ||
            clause.qc === 'QL-1-QC-04A' ||
            clause.qc === 'QL-1-QC-08' ||
            clause.qc === 'QL-1-QC-08A' ||
            clause.qc === 'QD-20')
        ) {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }

        // supplier_manu = 'Designs' sub sub path =====================================================
        // when supplier_manu = 'Designs' = ...(Supplier type: OEM Subtype 2)
        if (
          values.lanl.supplier_manu === 'Designs' &&
          (clause.qc === 'QL-1-QC-03' ||
            clause.qc === 'QL-1-QC-04A' ||
            clause.qc === 'QL-1-QC-08')
        ) {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }

        // supplier_manu = 'Only' sub sub path ========================================================
        // when supplier_manu = 'Only' = ...(Supplier type: Distributor)
        if (
          values.lanl.supplier_manu === 'Only' &&
          (clause.qc === 'QL-1-QC-03' ||
            clause.qc === 'QL-1-QC-04' ||
            clause.qc === 'QL-1-QC-04A' ||
            clause.qc === 'QL-1-QC-08' ||
            clause.qc === 'QL-1-QC-08A' ||
            clause.qc === 'QD-20')
        ) {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
        // qa_require = Will subcontractor be required to implement QA program... DOE O 414.1D,
        // or NQA-1-2008/1a-2009?
        if (values.lanl.qa_require === 'Yes' && clause.qc === 'QL-1-QC-02D') {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
        // type_b = Will the subcontractor manufacture Type B...
        if (values.lanl.type_b === 'Yes' && clause.qc === 'QL-1-QC-02F') {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
      }
      // proc_engin = Does the procurement include engineering/design services?
      if (
        values.lanl.proc_engin === 'Yes' &&
        (clause.qc === 'QL-1-QC-03' || clause.qc === 'QL-1-QC-15') &&
        values.supplier_options.Services
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }

    // eval_ded = 'Yes' sub path ===================================================================
    // Field Legend
    // eval_ded = Will the subcontractor perform a Technical Evaluation and/or Dedication as part of a...
    if (
      values.procurement_type === 'LANL' &&
      (values.pqd_type === 'QL-1' ||
        (values.masterExHQNR.pqd_type['QL-1'] && !values.release))
    ) {
      if (
        values.lanl.eval_ded === 'Yes' &&
        (clause.qc === 'QL-1-QC-04' ||
          clause.qc === 'QL-1-QC-04A' ||
          clause.qc === 'QL-1-QC-08' ||
          clause.qc === 'QL-1-QC-08A')
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }

    // cgd_options = 'Dedication' sub sub path =========================================================
    // Field Legend
    // eval_ded = Will the subcontractor perform a Technical Evaluation and/or Dedication as part of a...
    // cgd_options = Select the activities subcontractor will
    // perform as part of the Commercial Grade Dedication:
    if (
      values.procurement_type === 'LANL' &&
      (values.pqd_type === 'QL-1' ||
        (values.masterExHQNR.pqd_type['QL-1'] && !values.release)) &&
      values.lanl.eval_ded === 'Yes'
    ) {
      // cgd_options.Dedication = Subcontractor will perform a Technical Evaluation
      // (Supplier type: TPD Subtype 1) checked
      if (
        values.lanl.cgd_options?.Dedication &&
        (clause.qc === 'QL-1-QC-24' || clause.qc === 'QD-20')
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }

      if (
        values.lanl.cgd_options?.Dedication &&
        (clause.qc === 'QL-1-QC-14' ||
          clause.qc === 'QL-1-QC-15' ||
          clause.qc === 'QL-1-QC-16')
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }

      // cgd_options = 'TechEval' sub sub path =========================================================
      // Field Legend
      // eval_ded = Will the subcontractor perform a Technical Evaluation and/or
      // Dedication as part of a...
      // cgd_options = Select the activities subcontractor will perform as part of the
      // Commercial Grade Dedication:
      // cgd_options.TechEval = Subcontractor will perform Dedication activities
      // (Supplier type: TPD Subtype 2) checked
      if (
        values.lanl.cgd_options?.TechEval &&
        (clause.qc === 'QL-1-QC-03' ||
          clause.qc === 'QL-1-QC-26' ||
          clause.qc === 'QD-21')
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }

    // Exhibit-H Part LANL Nuclear Pathway modifiers
    // Field Legend
    // supplier_options.Physical = Subcontractor will provide physical items is checked
    if (
      values.procurement_type === 'LANL' &&
      (values.pqd_type === 'QL-1' ||
        (values.masterExHQNR.pqd_type['QL-1'] && !values.release))
    ) {
      if (values.supplier_options.Physical && clause.qc === 'QL-1-QC-09') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // hlr = QD-07 Do hoisting, lifting, or rigging gear require a proof load test?
      if (values.ExH_Part1.hlr === 'Yes' && clause.qc === 'QL-1-QC-15') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // nqa = QD-10 Does the scope of work include the performance of a nuclear quality
      // assurance audit(s)?
      if (values.ExH_Part1.nqa === 'Yes' && clause.qc === 'QL-1-QC-23') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // calibration = QD-12 Is calibration or calibrated equipment being procured?
      if (
        values.ExH_Part1.calibration === 'Yes' &&
        clause.qc === 'QL-1-QC-02E'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // item_proc has no question set to 'Yes' when Phyiscal items are checked
      if (values.ExH_Part1.item_proc === 'Yes' && clause.qc === 'QL-1-QC-19') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }

    // QL-2 Enhanced main path -----------------------------------------------------------------------

    // Calibration = 'Yes' sub path
    // values.supplier_options.Calibration = Subcontractor will only provide calibration
    // services supporting the LANL Calibration Program (see P330-2) checked
    if (
      values.supplier_options.Calibration &&
      (clause.qc === 'QD-12' ||
        clause.qc === 'QL-2-QC-01A' ||
        clause.qc === 'QL-2-QC-02E')
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }

    // Calibration = 'No' sub path =====================================================================
    // !values.supplier_options.Calibration = Calibration is NOT Check
    if (
      values.procurement_type === 'LANL' &&
      (values.pqd_type === 'QL-2' ||
        (values.masterExHQNR.pqd_type['QL-2'] && !values.release)) &&
      !values.supplier_options.Calibration &&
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
        clause.qc === 'QL-2-QC-20')
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }
    // !values.supplier_options.Calibration = Calibration is NOT Check
    if (
      values.procurement_type === 'LANL' &&
      (values.pqd_type === 'QL-2' ||
        (values.masterExHQNR.pqd_type['QL-2'] && !values.release)) &&
      !values.supplier_options.Calibration
    ) {
      // proc_software has no question is set by Software being checked
      if (
        values.supplier_options.Physical &&
        values.lanl.proc_software === 'Yes' &&
        (clause.qc === 'QL-2-QC-11' ||
          clause.qc === 'QL-2-QC-15' ||
          clause.qc === 'QL-2-QC-22')
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // qa_require = Will subcontractor be required to implement QA program... DOE O 414.1D,
      // or NQA-1-2008/1a-2009?
      if (values.lanl.qa_require === 'Yes' && clause.qc === 'QL-2-QC-02D') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // proc_engin = Does the procurement include engineering/design services?
      if (
        values.supplier_options.Services &&
        values.lanl.proc_engin === 'Yes' &&
        clause.qc === 'QL-2-QC-03'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // software has no question is set to 'Yes' when Software items is checked
      if (
        values.lanl.software === 'Yes' &&
        values.supplier_options.Software &&
        clause.qc === 'QL-2-QC-21'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // insturc_test = QD-02 Are inspection(s) or test(s) of specific attributes, items,
      // or properties required?
      if (
        values.ExH_Part1.insturc_test === 'Yes' &&
        values.pqd_type !== 'QL-3' &&
        clause.qc === 'QL-2-QC-13'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      //  hlr = QD-07 Do hoisting, lifting, or rigging gear require a proof load test?
      if (values.ExH_Part1.hlr === 'Yes' && clause.qc === 'QL-2-QC-13') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // oem = QD-11 Is a Certification Document other than an NQA-1
      // Certificate of Conformance required to be provided?
      if (values.ExH_Part1.oem === 'Yes' && clause.qc === 'QL-2-QC-08') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // calibration = QD-12 Is calibration or calibrated equipment being procured?
      if (
        values.ExH_Part1.calibration === 'Yes' &&
        clause.qc === 'QL-2-QC-02E'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // item_proc has no question is set 'Yes' when Physical items is checked
      if (
        values.ExH_Part1.item_proc === 'Yes' &&
        clause.qc === 'QL-2-QC-16' &&
        values.supplier_options.Physical
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // type_b = Will the subcontractor manufacture Type B...
      if (values.lanl.type_b === 'Yes' && clause.qc === 'QL-2-QC-02F') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }

    // QL-3 Standard main path -----------------------------------------------------------------------
    if (
      values.procurement_type === 'LANL' &&
      (values.pqd_type === 'QL-3' ||
        (values.masterExHQNR.pqd_type['QL-3'] && !values.release)) &&
      clause.qc === 'QL-3-QC-01A'
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }

    if (
      values.procurement_type === 'LANL' &&
      (values.pqd_type === 'QL-3' ||
        (values.masterExHQNR.pqd_type['QL-3'] && !values.release))
    ) {
      // qa_require = Will subcontractor be required to implement QA program... DOE O 414.1D,
      // or NQA-1-2008/1a-2009?
      if (values.lanl.qa_require === 'Yes' && clause.qc === 'QL-3-QC-01D') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // proc_engin = Does the procurement include engineering/design services?
      if (values.lanl.proc_engin === 'Yes' && clause.qc === 'QL-3-QC-02') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // software has no question is set to 'Yes' when Software items is checked
      if (values.lanl.software === 'Yes' && clause.qc === 'QL-3-QC-03') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }

    // QL-3 && Contruction check special case all input auto filled
    if (
      (values.pqd_type === 'QL-3' ||
        (values.masterExHQNR.pqd_type['QL-3'] && !values.release)) &&
      values.supplier_options.Contruction &&
      (clause.qc === 'QD-13A' ||
        clause.qc === 'QD-15' ||
        clause.qc === 'QD-19' ||
        clause.qc === 'QD-23')
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }

    // Exhibit H Part 1 all routes ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

    // QDs if statements left in numeric order with some redudant outer
    // if statement logic for easier maintainability
    if (
      values.procurement_type === 'LANL' ||
      values.procurement_type === 'DOE'
    ) {
      // !values.supplier_options.Software = Software is NOT Checked
      // !values.supplier_options.Services = Services is NOT Checked
      // values.supplier_options.Physical = Physical IS Checked
      // cert_conf = QD-01 Is an NQA-1 Certificate of Conformance a desired
      // deliverable for this procurement?
      if (
        !values.supplier_options.Software &&
        !values.supplier_options.Services &&
        values.supplier_options.Physical &&
        clause.qc === 'QD-01' &&
        (values.pqd_type === 'QL-1' ||
          (values.masterExHQNR.pqd_type['QL-1'] && !values.release)) &&
        (values.procurement_type === 'LANL' ||
          (values.procurement_type === 'DOE' &&
            values.ExH_Part1.cert_conf === 'Yes'))
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // insturc_test = QD-02 Are inspection(s) or test(s) of specific attributes,
      // items, or properties required?
      if (values.ExH_Part1.insturc_test === 'Yes' && clause.qc === 'QD-02') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // insturc_test = QD-02 Are inspection(s) or test(s) of specific attributes,
      // items, or properties required?
      if (
        values.ExH_Part1.insturc_test === 'Yes' &&
        clause.qc === 'QD-04' &&
        values.pqd_type !== 'QL-3'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // insturc_test = QD-02 Are inspection(s) or test(s) of specific attributes, items,
      // or properties required?
      // cert_calib = QD-04 Are calibration certificates for subcontractor owned M&TE required?
      if (
        values.ExH_Part1.insturc_test === 'Yes' &&
        values.ExH_Part1.cert_calib === 'Yes' &&
        clause.qc === 'QD-04' &&
        (values.pqd_type === 'QL-3' ||
          (values.masterExHQNR.pqd_type['QL-3'] && !values.release))
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // insturc_test = QD-02 Are inspection(s) or test(s) of specific attributes, items,
      // or properties required?
      if (
        values.ExH_Part1.insturc_test === 'Yes' &&
        (values.pqd_type === 'QL-1' ||
          (values.masterExHQNR.pqd_type['QL-1'] && !values.release)) &&
        (clause.qc === 'QL-1-QC-14' ||
          clause.qc === 'QL-1-QC-15' ||
          clause.qc === 'QL-1-QC-16')
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // insturc_test = QD-02 Are inspection(s) or test(s) of specific attributes, items,
      // or properties required?
      if (
        values.ExH_Part1.insturc_test === 'Yes' &&
        clause.qc === 'QL-2-QC-14' &&
        (values.pqd_type === 'QL-2' ||
          (values.masterExHQNR.pqd_type['QL-2'] && !values.release))
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // eng_draw = QD-03 Are engineering design drawings, calculations,
      // or analyses of specific items, systems, or models an output of thescope of work?
      if (
        values.ExH_Part1.eng_draw === 'Yes' &&
        clause.qc === 'QD-03' &&
        (values.supplier_options.Services ||
          values.supplier_options.Contruction ||
          values.supplier_options.Physical)
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }

      // ExH Part 1 questions when physical items are checked
      // cmtr = QD-05 Are Certified Material Test Reports required for materials or components
      if (values.supplier_options.Physical) {
        if (values.ExH_Part1.cmtr === 'Yes' && clause.qc === 'QD-05') {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
        // storage_req = QD-06 Do any items have limited shelf life or special storage requirements?
        if (values.ExH_Part1.storage_req === 'Yes' && clause.qc === 'QD-06') {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
        //  hlr = Do hoisting, lifting, or rigging gear require a proof load test? QD-07
        if (values.ExH_Part1.hlr === 'Yes' && clause.qc === 'QD-07') {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
        // item_mark = QD-08 Do drawings, specifications, codes, or
        // standards require items to have unique serial numbers or other markings?
        if (values.ExH_Part1.item_mark === 'Yes' && clause.qc === 'QD-08') {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
      }
      // lanl_hold = QD-09 Are there any hold points for witness, test,
      // inspection, or assessment by LANL personnel for this procurement?
      if (values.ExH_Part1.lanl_hold === 'Yes' && clause.qc === 'QD-09') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
      // nqa = QD-10 Does the scope of work include the performance of a
      // nuclear quality assurance audit(s)?
      if (
        values.ExH_Part1.nqa === 'Yes' &&
        values.supplier_options.Services &&
        (values.pqd_type === 'QL-1' ||
          (values.masterExHQNR.pqd_type['QL-1'] && !values.release)) &&
        clause.qc === 'QD-10'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }

      // ExH Part 1 questions when physical items OR Software are checked
      if (
        values.supplier_options.Physical ||
        values.supplier_options.Software
      ) {
        // oem = QD-11 Is a Certification Document other than an NQA-1
        // Certificate of Conformance required to be provided?
        if (values.ExH_Part1.oem === 'Yes' && clause.qc === 'QD-11') {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
      }
      // calibration = QD-12 Is calibration or calibrated equipment being procured?
      if (values.ExH_Part1.calibration === 'Yes' && clause.qc === 'QD-12') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }

      // ExH Part 1 questions when physical items are checked
      if (values.supplier_options.Physical) {
        // item_proc has no question is set 'Yes' when Physical items is checked QD-13 QD-23
        if (
          values.ExH_Part1.item_proc === 'Yes' &&
          (clause.qc === 'QD-13' || clause.qc === 'QD-23')
        ) {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
      }
      // proj_qa_qc = QD-14 Does the scope of work require the subcontractor to develop
      // a project specific Quality Assurance/Quality Control (QA/QC) plan?
      if (values.ExH_Part1.proj_qa_qc === 'Yes' && clause.qc === 'QD-14') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }

      // ExH Part 1 questions when physical items are checked
      if (values.supplier_options.Physical) {
        // oem_spare = QD-15 Does the procurement include any unique equipment with spare
        // or replacement parts that are not industry standard?
        if (values.ExH_Part1.oem_spare === 'Yes' && clause.qc === 'QD-15') {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
        // as_built = QD-16 Does the procurement require the subcontractor to provide
        // final configuration drawings (As-Built)
        if (values.ExH_Part1.as_built === 'Yes' && clause.qc === 'QD-16') {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
      }
      // req_qual = QD-17 Does the scope of work for the procurement include performing
      // activities where personnel require documented qualification or certification?
      if (values.ExH_Part1.req_qual === 'Yes' && clause.qc === 'QD-17') {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }

      // ExH Part 1 questions when physical items are checked
      // cert_analy = QD-18 Is a certificate of analysis required for any chemicals or gases?
      if (values.supplier_options.Physical) {
        if (values.ExH_Part1.cert_analy === 'Yes' && clause.qc === 'QD-18') {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
      }

      // ExH Part 1 questions when physical items OR Software are checked
      if (
        values.supplier_options.Physical ||
        values.supplier_options.Software
      ) {
        // manual_materials = QD-19 Are manuals/instructions required for the equipment/software?
        if (
          values.ExH_Part1.manual_materials === 'Yes' &&
          clause.qc === 'QD-19'
        ) {
          clauseSetList.add(clause);
          clauseData[clause.id] = clause;
        }
      }
      // cmtr = QD-05 Are Certified Material Test Reports required for materials or components
      // storage_req = QD-06 Do any items have limited shelf life or special storage requirements?
      if (
        values.pqd_type !== 'QL-3' &&
        (values.ExH_Part1.cmtr === 'Yes' ||
          values.ExH_Part1.storage_req === 'Yes') &&
        clause.qc === 'QD-22'
      ) {
        clauseSetList.add(clause);
        clauseData[clause.id] = clause;
      }
    }
    if (
      values.procurement_type === 'SD330' &&
      values.supplier_qa_qc === 'Yes' &&
      clause.qc === 'QD-14'
    ) {
      clauseSetList.add(clause);
      clauseData[clause.id] = clause;
    }
  });

  const selectedClauses = Array.from(clauseSetList);
  values.clauses = clauseData;
  return selectedClauses;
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
