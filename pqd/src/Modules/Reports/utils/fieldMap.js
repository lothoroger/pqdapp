// import SPMap from '../../utils/system_process_map';

import F2033FacilitiesAPI from '../../F2033Facilities/F2033FacilitiesAPI';
import { software_criteria, software_risk1 } from '../../Form2033/Form2033Form/constants';

/**
 * Nested fields are deliniated by $ so as not to wreck formik's
 * values structure.  This is converted to dot notation on the back end
 */
const { data } = await F2033FacilitiesAPI.getAll();
const facilities = data?.filter(
  (facility) => facility.status === 'Active'
) || [];

const fieldMap = {
  'Software Grading Information': {
    id: {
      humanName: 'Form 2033 (ID)',
      text: 'The Form 2033 Number (ie. F2033-2024-123)',
    },
    status: {
      type: 'check',
      humanName: 'Status',
      text: 'The current status of a record',
      options: [
        ['Pending', 'Pending'],
        ['SO Reviewing', 'SO Reviewing'],
        ['RLM Reviewing', 'RLM Reviewing'],
        ['DA Reviewing', 'DA Reviewing'],
        ['SME Reviewing', 'SME Reviewing'],
        ['Completed', 'Completed'],
      ],
    },
    __v: {
      humanName: 'Revision #',
      text: 'Revision #',
      type: 'number',
    },
    sqa: {
      humanName: 'LANL SQA Procedure',
      text: 'Software quality requirements for this software will be implemented under the following procedure (select one):',
      type: 'radio',
      options: [['P1040', 'P1040'], ['STD-342-100', 'STD_342']],
    },
    software_designation: {
      humanName: 'Software Kind',
      text: 'Software Kind (Developed, Acquired, etc.)',
      type: 'radio',
      options: ['Developed', 'Configurable', 'Acquired'],
    },
    software_type: {
      humanName: 'Software Type',
      text: 'Software Type (SS, RS, CC, LTCC)',
      type: 'check',
      options: ['SS', 'SSS', 'SHADS', 'SMACS', 'RS', 'CC', 'LTCC'],
    },
    srl: {
      humanName: 'Software Risk Level',
      text: 'Software Risk Level',
      type: 'check',
      options: ['1', '2', '3'],
    },
    rfp: {
      humanName: 'Request For Proposal (RFP)',
      text: 'This Form 2033 is used as the basis for an RFP',
      type: 'radio',
      options: ['Yes', 'No']
    },
    created: {
      humanName: 'Created',
      type: 'date',
      text: 'The initial creation date of the Form 2033',
    },
    updated: {
      humanName: 'Last Updated',
      type: 'date',
      text: 'The date the Form 2033 was last updated and reviewed'
    },
    owningGroup: {
      humanName: 'Owning Group',
      text: 'Owning Group',
    }
  },
  'Software Identification/General Criteria/Additional Information': {
    description: {
      humanName: 'Description',
      text: 'Brief Software Description',
    },
    software_name: {
      humanName: 'Software Name',
      text: 'Software Name',
    },
    version: {
      humanName: 'Version',
      text: 'Version',
    },
    software_state: {
      humanName: 'Software State',
      text: 'Active/Inactive/In Procurement',
      type: 'check',
      options: [
        'Inactive',
        'In Procurement/Acquisition',
        'In Development/Testing',
        'Active',
        'Retired',
        'Retired - Superseded',
      ]
    },
    general_criteria: {
      humanName: 'General Software Criteria',
      type: 'check',
      text: 'General Software Criteria',
      options: [
        ['A hazard category 2 or 3 nuclear facility', 'nuclear_Facilities'],
        ['A below hazard category 3 nuclear facility', 'nuclear_Facilities3'],
        ['A facility performing activities subject to 10 CFR 835, Occupational Radiation Protection', 'radiation_Protection'],
        ['An accelerator, live-firing range, biological hazard facility, high explosive facility, or moderate- or high-chemical hazard facility', 'facility_Hazard'],
        ['For a LANL Mission Essential Function (MEF)', 'mef_'],
        ['The software will affect or potentially affect the nuclear safety of a LANL nuclear facility.', 'nuclear_Safety'],
        ['General Purpose Software', 'General'],
        ['System Software', 'System'],
        ['Software Tools', 'Tools'],
        ['Device Drivers, Firmware', 'Firmware'],
        ['Software Licenses', 'Licenses'],
        ['Software Services', 'Services'],
        ['Production Agency, Weapon-related Software', 'Weapons'],
        ['The software is custom developed, performs additional functions, and/or meets any additional criteria not listed above.', 'NA'],
      ]
    },
    es_software: {
      humanName: 'Facility Engineering Design Software',
      type: 'check',
      text: 'Facility Engineering Design Software',
      options: [['Facility Engineering Design Software', 'engin_services']],
    },
    software_criteria: {
      humanName: 'Software Type Criteria',
      type: 'check',
      text: 'Software Type Criteria',
      options: software_criteria
    },
    software_risk: {
      humanName: 'Software Risk Level Criteria',
      type: 'check',
      text: 'Software Risk Level Criteria',
      options: software_risk1
    }
  },
  'Detailed Software Information': {
    sd_use: {
      humanName: 'What will the software be used for?',
      text: 'What will the software be used for?',
    },
    sd_where: {
      humanName: 'Where will the software be used?',
      text: 'Where will the software be used?',
    },
    sd_org: {
      humanName: 'Which organizations/individuals will use this software?',
      text: 'Which organizations/individuals will use this software?',
    },
    building_tas: {
      humanName: 'Building TAs',
      text: 'Building TAs',
      type: 'multiSelect',
      options: facilities
    },
    fod: {
      humanName: 'FOD',
      type: 'check',
      text: 'FOD',
      options: [
        ['IF', 'IF'],
        ['LANSCE', 'LANSCE'],
        ['STO', 'STO'],
        ['TA-55, CMR & Waste Operations', 'TA55'],
        ['UI', 'UI'],
        ['WFO', 'WFO'],
      ]
    },
  },
  'ESM Chapter 21 Software': {
    esm_software_id: {
      humanName: 'Software ID',
      text: 'Software ID',

    },
    esm_management_level: {
      humanName: 'Management Level',
      text: 'Management Level',
      type: 'radio',
      options: ['ML-1', 'ML-2', 'ML-3', 'ML-4'],
    },
    esm_ssc_status: {
      humanName: 'SSC Status',
      text: 'SSC Software/Non-SSC Software',
      type: 'radio',
      options: [['SSC Software', 'SSC'], ['Non-SSC Software', 'Non-SSC']],
    },
  },
  rejected: {
    rejected: {
      humanName: 'Rejected',
      text: 'Rejected',
      type: 'radio',
      options: ['Yes', 'No'],
    },
    rejected_by_role: {
      humanName: 'Rejected By Role',
      text: 'Rejected By Role',
      type: 'radio',
      options: [['RLM', 'rlm'], ['DA', 'ulda'], ['SQA-SME', 'sme']]
    },
  },
  signatures: {
    softwareowner$z_number: {
      humanName: 'Software Owner Z#',
      text: 'Software Owner Z#',
    },
    softwareowner$name: {
      humanName: 'Software Owner Name',
      text: 'Software Owner Name',
    },
    softwareowner$group: {
      humanName: 'Software Owner Group',
      text: 'Software Owner Group',
    },
    softwareowner$date: {
      humanName: 'Software Owner Date',
      text: 'Software Owner signature updated',
      type: 'date',
    },
    rlm$z_number: {
      humanName: 'RLM Z#',
      text: 'RLM Z#',
    },
    rlm$name: {
      humanName: 'RLM Name',
      text: 'RLM Name',
    },
    rlm$group: {
      humanName: 'RLM Group',
      text: 'RLM Group',
    },
    rlm$date: {
      humanName: 'RLM Date',
      text: 'RLM signature updated',
      type: 'date',
    },
    ulda$z_number: {
      humanName: 'DA Z#',
      text: 'DA Z#',
    },
    ulda$name: {
      humanName: 'DA Name',
      text: 'DA Name',
    },
    ulda$group: {
      humanName: 'DA Group',
      text: 'DA Group',
    },
    ulda$date: {
      humanName: 'DA Date',
      text: 'DA signature updated',
      type: 'date',
    },
    sme$z_number: {
      humanName: 'SQE SME Z#',
      text: 'SQE SME Z#',
    },
    sme$name: {
      humanName: 'SQE SME Name',
      text: 'SQE SME Name',
    },
    sme$group: {
      humanName: 'SQE SME Group',
      text: 'SQE SME Group',
    },
    sme$date: {
      humanName: 'SQE SME Date',
      text: 'SQE SME signature updated',
      type: 'date',
    },
  },
};

const fieldLabels = {};
Object.keys(fieldMap)
  .forEach((section) => Object.keys(fieldMap[section])
    .forEach((field) => {
      // establish the section
      if (!fieldLabels[section]) {
        fieldLabels[section] = {};
      }

      // save the label
      fieldLabels[section][field] = fieldMap[section][field].text;
    })
  );

export default fieldMap;
export { fieldLabels };
