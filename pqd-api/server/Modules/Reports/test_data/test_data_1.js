// for ncr.model.report() test

const record = {
  not_ltcc: {
    building_tas: [
      {
        _id: '667f0ca9227868000154188d',
        id: 2,
        status: 'Active',
        label: 'SITE-WIDE',
        locked: true,
        updatedAt: '2024-07-01T23:05:12.842Z',
        user: {
          name: 'Constance Helen Shutt',
          z_number: '382634',
          group: 'ADS-MAS'
        }
      }
    ],
    fod: {
      IF: true,
      LANSCE: false,
      STO: false,
      TA55: false,
      UI: false,
      WFO: false
    },
    sd_use: 'test',
    sd_where: 'test',
    sd_org: 'test',
    sqa: 'P1040',
    software_designation: 'Developed',
    software_criteria: {
      SSS1: true,
      SSS2: false,
      SHADS1: false,
      SHADS2: false,
      SMACS1: false,
      SMACS2: false,
      RS1: false,
      RS2: false,
      NA: false
    },
    software_criteria_comments: 'test',
    software_risk: {
      SRL1a: true,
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
      SRL3d: false
    },
    srl_comments: '',
    esm_software_id: '',
    esm_management_level: '',
    esm_ssc_status: ''
  },
  rlm: {
    user: {
      group: 'ADS-MAS',
      name: 'Gregory Thomas Garcia',
      z_number: '335241'
    },
    date: '',
    invalid_reason: '',
    status: 'unassigned',
    valid_2033: ''
  },
  sme: {
    user: {
      z_number: '',
      name: '',
      group: ''
    },
    date: '',
    invalid_reason: '',
    status: 'unassigned',
    valid_2033: ''
  },
  softwareowner: {
    user: {
      group: 'ADS-MAS',
      name: 'Gregory Thomas Garcia',
      z_number: '335241'
    },
    date: '2025-10-08T20:45:49.980Z',
    status: 'assigned'
  },
  ulda: {
    user: {
      group: 'ADS-MAS',
      z_number: '335241',
      name: 'Gregory Thomas Garcia'
    },
    status: 'unassigned',
    date: 'Oct 8, 2025 1:45 PM'
  },
  description: 'test',
  es_software: {
    engin_services: true
  },
  general_criteria: {
    facility_Hazard: false,
    mef_: false,
    NA: false,
    nuclear_Safety: false,
    nuclear_Facilities: true,
    nuclear_Facilities3: false,
    radiation_Protection: false,
    Firmware: false,
    General: false,
    Licenses: false,
    Services: false,
    System: false,
    Tools: false,
    Weapon: false
  },
  general_criteria_comments: 'test',
  isCompleted: false,
  isRev: false,
  legacy: 'No',
  locked: true,
  ltcc: false,
  rejected: false,
  rejected_by: '',
  rejection_reason: '',
  revision_history: [],
  revertRecord: false,
  reassignedSME: false,
  rfp: 'No',
  save_only_rev: false,
  software_name: 'test',
  software_state: 'Active',
  software_type: 'SS',
  srl: 1,
  status: '',
  ulda_type: 'DA',
  isULDA: true,
  version: 'test',
  deleted: '',
  user: {
    group: 'ADS-MAS',
    name: 'Gregory Thomas Garcia',
    z_number: '335241'
  },
  id: 'F2033-2025-102',
  __v: 0
};

const formData = {
  filters: [{ field: null }],
  fields: {
    metaData: {
      all: true,
      id: true,
      status: true,
      __v: true,
      ltcc: true,
      software_type: true,
      srl: true,
      rfp: true,
      created: true,
      updated: true
    },
    'Software Identification/General Criteria/Additional Information': {
      all: true,
      description: true,
      software_name: true,
      version: true,
      software_state: true,
      general_criteria: true,
      es_software: true
    },
    'non-ltcc': {
      all: true,
      sd_use: true,
      sd_where: true,
      sd_org: true,
      building_tas: true,
      fod: true,
      sqa: true,
      software_designation: true,
      esm_software_id: true,
      esm_management_level: true,
      esm_ssc_status: true
    },
    rejected: {
      all: true,
      rejected: true,
      rejected_by_role: true
    },
    admin: {
      all: true,
      legacy: true
    },
    signatures: {
      all: false,
      softwareowner$z_number: false,
      softwareowner$name: false,
      softwareowner$group: false,
      softwareowner$status: false,
      softwareowner$date: false,
      rlm$z_number: false,
      rlm$name: false,
      rlm$group: false,
      rlm$status: false,
      rlm$date: false,
      ulda$z_number: false,
      ulda$name: false,
      ulda$group: false,
      ulda$status: false,
      ulda$date: false,
      sme$z_number: false,
      sme$name: false,
      sme$group: false,
      sme$status: false,
      sme$date: false
    }
  },
  title: 'New Report',
};

const test_data = {
  formData,
  record,
};

export default test_data;
