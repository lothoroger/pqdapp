import {
  it,
  expect,
  afterAll,
  describe,
  jest,
} from '@jest/globals';
import moment from 'moment';
import db from '../../../../config/database';
import config from '../../../../config/test.config';
import cloneDeep from 'clone-deep';
import User from '../../Core/Users/user.model';
import EmployeeApi from '../../Core/Users/employee_api';
import Form2033 from '../form2033.model';
import sql from 'mssql';

const testDate = moment().format('L');
const testUser = {
  z_number: config.z_number,
  name: 'Test Name',
  group: 'Test-Group',
};

// Mock the employee lookup so record updates that re-fetch a user by Z#
// use the fake testConfig users instead of hitting the real employee database.
const mockGetEmployee = jest.fn((z_number) => {
  const found = config.users.find((u) => u.z_number === z_number);
  if (!found) return Promise.resolve(null);

  const [first_name, ...rest] = found.name.split(' ');
  return Promise.resolve({
    z_number: found.z_number,
    first_name,
    last_name: rest.join(' '),
    full_name: found.name,
    email: found.email,
    group: found.group,
    division: null,
    ald: null,
    dd: null,
    rlm_znumber: '',
    rlm_name: '',
    rlm_group: '',
    term_date: null,
  });
});
jest.spyOn(EmployeeApi, 'getEmployee').mockImplementation(mockGetEmployee);
const currentYear = moment().year();

afterAll(async () => {
  sql.close();
  await Form2033.collection.drop();
  await User.collection.drop();
  await db.close(true);
});

describe('Form 2033', () => {
  it('Should create a record with form data, id for LTCC. Software Owner is assigned and record is pending', async () => {
    const formData = {
      description: 'test',
      es_software: { engin_services: true },
      locked: true,
      ltcc: true,
      general_criteria: { NA: true },
      general_criteria_comments: 'test',
      software_name: 'test',
      softwareowner: {
        status: '',
        date: testDate,
        user: testUser
      },
      srl: 'No SRL',
      software_state: 'Active',
      version: 'test',
      legacy: 'No',
    };

    const expectedRecord = {
      description: 'test',
      es_software: { engin_services: true },
      id: `F2033-${currentYear}-1`,
      locked: true,
      ltcc: true,
      general_criteria: { NA: true },
      general_criteria_comments: 'test',
      software_name: 'test',
      softwareowner: {
        status: 'assigned',
        date: testDate,
        user: testUser
      },
      srl: 'No SRL',
      software_state: 'Active',
      status: 'SO Reviewing',
      legacy: 'No',
      version: 'test',
    };

    const received = await Form2033.add(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Edit existing record for LTCC and resubmit, return same ID', async () => {
    const formData = {
      description: 'test edit',
      es_software: { engin_services: false },
      id: `F2033-${currentYear}-1`,
      ltcc: true,
      general_criteria: { NA: false },
      general_criteria_comments: 'test edit',
      software_name: 'test edit',
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      srl: 'SRL',
      software_state: 'Inactive',
      version: 'Changed',
      locked: true,
      __v: 0
    };

    const expectedRecord = {
      description: 'test edit',
      es_software: { engin_services: false },
      id: `F2033-${currentYear}-1`,
      ltcc: true,
      general_criteria: { NA: false },
      general_criteria_comments: 'test edit',
      software_name: 'test edit',
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      srl: 'SRL',
      software_state: 'Inactive',
      version: 'Changed',
      locked: true,
      status: 'Completed',
      __v: 0
    };
    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Should create a record with form data, id for "Request For Proposal" (RFP). Software Owner is "assigned" then update record to "RFP Reviewing" status', async () => {
    const formDataCreate = {
      description: 'test',
      general_criteria: { NA: true },
      general_criteria_comments: 'test',
      id: `F2033-${currentYear}-2`,
      locked: true,
      ltcc: true,
      rfp: 'Yes',
      software_name: 'test',
      srl: 'No SRL',
      softwareowner: {
        status: 'unassigned',
        date: testDate,
        user: testUser
      },
      version: 'test',
    };

    const expectedRecord = {
      description: 'test',
      general_criteria: { NA: true },
      general_criteria_comments: 'test',
      id: `F2033-${currentYear}-2`,
      locked: true,
      ltcc: true,
      rfp: 'Yes',
      software_name: 'test',
      srl: 'No SRL',
      status: 'RFP Reviewing',
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      version: 'test',
    };

    const formData = await Form2033.add(formDataCreate, testUser);
    // After record is created (Step 0) and software owner is "assigned",
    // update formData for software owner to "approved"
    formData.softwareowner.status = 'approved';

    // Now update the record to complete the RFP
    const updateRecord = await Form2033.update(formData, testUser);
    expect(updateRecord).toMatchObject(expectedRecord);
  });

  it('Should edit the RFP record to Non-RFP. This will then save the current record status before updating the record to Pending and approved by SO', async () => {
    const formDataRFP = {
      description: 'test',
      general_criteria: { NA: true },
      general_criteria_comments: 'test',
      id: `F2033-${currentYear}-2`,
      locked: true,
      ltcc: true,
      rfp: 'Yes',
      software_name: 'test',
      srl: 'No SRL',
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'RFP Reviewing',
      version: 'test',
    };

    const formDataUpdate = {
      description: 'test description',
      es_software: { engin_services: true },
      id: `F2033-${currentYear}-2`,
      isULDA: false,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        fod: { LANSCE: true }
      },
      rlm: {
        status: 'unassigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      rfp: 'No',
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: '',
        date: testDate,
        user: testUser
      },
      software_type: 'CC',
      status: 'Pending',
    };

    const expectedRecord = {
      description: 'test description',
      es_software: { engin_services: true },
      isULDA: false,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        fod: { LANSCE: true }
      },
      previousRecord: { ...formDataRFP },
      rlm: {
        status: 'assigned',
        date: testDate,
        valid_2033: ''
      },
      sme: {
        status: '',
        date: testDate,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      software_type: 'CC',
      status: 'RLM Reviewing',
    };

    const formData = await Form2033.update(formDataUpdate, testUser);
    // After record is created (Step 0) and software owner is "assigned",
    // update formData for software owner to "approved"
    formData.softwareowner.status = 'approved';

    // Now update the record to complete the RFP
    const updateRecord = await Form2033.update(formData, testUser);
    expect(updateRecord).toMatchObject(expectedRecord);
  });

  // Step 0: Adding record for multi-step approval process for non-DA approvals.
  // "Pending" record status returned
  it('non-LTCC initial submit, should return "Pending" record status & Software Owner "assigned", isULDA false', async () => {
    // Non DA approval Form2033-3
    const formData = {
      description: 'test description',
      es_software: { engin_services: true },
      isULDA: false,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        fod: { LANSCE: true }
      },
      rlm: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: '',
        date: testDate,
        user: testUser
      },
      software_type: 'CC',
      status: 'Pending',
    };

    const expectedRecord = {
      description: 'test description',
      es_software: { engin_services: true },
      id: `F2033-${currentYear}-3`,
      isULDA: false,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        fod: { LANSCE: true }
      },
      rlm: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'assigned',
        date: testDate,
        user: testUser
      },
      software_type: 'CC',
      status: 'SO Reviewing',
    };

    const received = await Form2033.add(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Step 1: Pending and updates the record. "RLM Reviewing" record status returned
  it('non-LTCC Pending Software Owner approved and submits, updated record should return "RLM Reviewing" status isULDA is false', async () => {
    const formData = {
      id: `F2033-${currentYear}-3`,
      es_software: { engin_services: true },
      isULDA: false,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        fod: { LANSCE: true }
      },
      rlm: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Pending',
    };

    const expectedRecord = {
      es_software: { engin_services: true },
      id: `F2033-${currentYear}-3`,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040'
      },
      rlm: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'RLM Reviewing',
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Step 2-A: RLM reviewing and approved update the record. "SME Reviewing" record status returned
  it('non-LTCC RLM apporves and software_type is "CC", updated record should return "SME Reviewing" status', async () => {
    const formData = {
      id: `F2033-${currentYear}-3`,
      isULDA: false,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        fod: { LANSCE: true }
      },
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      software_type: 'CC',
      status: 'RLM Reviewing',
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-3`,
      isULDA: false,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        fod: { LANSCE: true }
      },
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'SME Reviewing',
    };
    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Step 3: SME reviews and approves. "Completed" record status returned
  it('non-LTCC SME Reviews and submits for isULDA false, updated record should return "Completed" status, isComplete true and previousRecord: {},', async () => {
    const formData = {
      id: `F2033-${currentYear}-3`,
      isCompleted: false,
      isULDA: false,
      locked: true,
      not_ltcc: {
        sqa: 'P1040'
      },
      previousRecord: {},
      rfp: 'No',
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'SME Reviewing',
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040'
      },
      previousRecord: {},
      rfp: 'No',
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Completed',
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Step 0: Adding record for multi-step approval process for DA approvals.
  // "Pending" record status returned
  it('non-LTCC initial submit, should return "Pending" record status & Software Owner "assigned", isULDA true', async () => {
    // DA approval Form2033-4
    const formData = {
      description: 'test description',
      isULDA: true,
      locked: true,
      ltcc: false,
      not_ltcc: {
        building_tas: [
          { label: 'test' },
          { label: 'test' },
        ],
        fod: {
          STO: true,
          TA55: true,
        },
        sd_use: 'test',
        sd_where: 'test',
        sd_org: 'test',
        sqa: 'P1040',
        software_designation: 'test',
        software_criteria: {
          SSS1: true,
          RS: true
        },
        software_risk: {
          SRL1c: true
        },
        software_criteria_comments: 'test',
      },
      general_criteria_comments: 'test',
      rfp: 'No',
      rlm: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      general_criteria: {
        Weapon: true
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: '',
        date: testDate,
        user: testUser
      },
      software_name: 'test name',
      software_type: 'SSS',
      software_criteria_comments: 'test',
      srl: 'SRL',
      status: 'Pending',
      ulda: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      ulda_type: 'Facility Design Authority Representative (FDAR)',
      user: testUser,
      version: '1.0',
    };

    const expectedRecord = {
      description: 'test description',
      id: `F2033-${currentYear}-4`,
      isULDA: true,
      locked: true,
      ltcc: false,
      not_ltcc: {
        building_tas: [
          { label: 'test' },
          { label: 'test' },
        ],
        fod: {
          STO: true,
          TA55: true,
        },
        sd_use: 'test',
        sd_where: 'test',
        sd_org: 'test',
        sqa: 'P1040',
        software_designation: 'test',
        software_criteria: {
          SSS1: true,
          RS: true
        },
        software_risk: {
          SRL1c: true
        },
        software_criteria_comments: 'test',
      },
      general_criteria_comments: 'test',
      rfp: 'No',
      rlm: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      general_criteria: {
        Weapon: true
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'assigned',
        date: testDate,
        user: testUser
      },
      software_name: 'test name',
      software_type: 'SSS',
      srl: 'SRL',
      status: 'SO Reviewing',
      ulda: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      ulda_type: 'Facility Design Authority Representative (FDAR)',
      user: testUser,
      version: '1.0',
    };

    const received = await Form2033.add(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Step 1: Pending and updates the record. "RLM Reviewing" record status returned
  it('non-LTCC Pending Software Owner approved and submits, updated record should return "RLM Reviewing" status isULDA is true', async () => {
    const formData = {
      id: `F2033-${currentYear}-4`,
      locked: true,
      rlm: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Pending',
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-4`,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040'
      },
      rlm: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'RLM Reviewing',
      ulda: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      }
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Step 1.5 (optional if isULDA: true): RLM reviewing and approved update the record.
  // "DA Reviewing" record status returned
  it('non-LTCC RLM apporves and software_type is NOT "CC" and isULDA is true, updated record should return "DA Reviewing" status', async () => {
    const formData = {
      id: `F2033-${currentYear}-4`,
      isULDA: true,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        fod: { LANSCE: true }
      },
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      ulda: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      software_type: 'SSS',
      status: 'RLM Reviewing',
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-4`,
      isULDA: true,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040'
      },
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      ulda: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'DA Reviewing',
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Step 2-B: ULDA reviewing SQA is 'P1040' and updates the record. "SME Reviewing" record status returned
  it('non-LTCC RLM and DA apporves and software_type is NOT "CC", updated record should return "SME Reviewing" status', async () => {
    const formData = {
      id: `F2033-${currentYear}-4`,
      isULDA: true,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        fod: { LANSCE: true }
      },
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      software_type: 'test',
      status: 'DA Reviewing',
      ulda: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-4`,
      isULDA: true,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040'
      },
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      software_type: 'test',
      status: 'SME Reviewing',
      ulda: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Step 2-B: DA reviewing SQA is 'STD_342' and updates the record. "SME Reviewing" record status returned
  it('non-LTCC RLM and DA apporves and SQA is "STD_342" ML level is NOT "ML-4", updated record should return "SME Reviewing" status', async () => {
    const formData = {
      id: `F2033-${currentYear}-4`,
      isULDA: true,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'STD_342',
        esm_management_level: 'test',
        fod: { LANSCE: true }
      },
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      software_type: 'test',
      status: 'DA Reviewing',
      ulda: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-4`,
      isULDA: true,
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'STD_342',
        esm_management_level: 'test'
      },
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      software_type: 'test',
      status: 'SME Reviewing',
      ulda: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Step 3: SME reviews and approves. "Completed" record status returned
  it('non-LTCC SME Reviews and submits isULDA is true, updated record should return "Completed" status, isComplete true and previousRecord: {},', async () => {
    const formData = {
      id: `F2033-${currentYear}-4`,
      isCompleted: false,
      locked: true,
      ltcc: false,
      rfp: 'No',
      not_ltcc: {
        sqa: 'P1040',
        fod: { LANSCE: true }
      },
      previousRecord: {},
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'SME Reviewing',
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-4`,
      isCompleted: true,
      locked: true,
      ltcc: false,
      rfp: 'No',
      not_ltcc: {
        sqa: 'P1040'
      },
      previousRecord: {},
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Completed',
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Should edit and update the record and get a new rev number', async () => {

    const oldForm2033 = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      isRev: true,
      srl: '1',
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040'
      },
      previousRecord: {},
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      software_name: 'test',
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Completed',
      version: '1.0',
      __v: 0,
    };

    const newForm2033 = cloneDeep(oldForm2033);
    newForm2033.previousRecord = { ...oldForm2033 };
    newForm2033.software_name = 'New Name';
    newForm2033.version = '2.0';
    newForm2033.srl = 'This has changed to 2';
    const expectedRecord = {
      revision_history: [{
        date: testDate,
        fields: [{
          name: 'srl',
          old_value: newForm2033.previousRecord.srl,
          new_value: newForm2033.srl,
        },
        {
          name: 'software_name',
          old_value: newForm2033.previousRecord.software_name,
          new_value: newForm2033.software_name,
        },
        {
          name: 'version',
          old_value: newForm2033.previousRecord.version,
          new_value: newForm2033.version,
        },
        ],
        revNum: 1,
      }],
      __v: 1,
    };
    const received = await Form2033.logChangesAndUpdate(newForm2033.previousRecord, newForm2033, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Should edit and update the record and get NO new rev num', async () => {

    const oldForm2033 = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      isRev: false,
      srl: '1',
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040'
      },
      previousRecord: {},
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Completed',
      version: '1.0',
      __v: 0,
    };

    const newForm2033 = cloneDeep(oldForm2033);
    newForm2033.previousRecord = { ...oldForm2033 };
    newForm2033.version = '2.0';
    const expectedRecord = {
      revision_history: [{
        date: testDate,
        fields: [{
          name: 'version',
          old_value: oldForm2033.version,
          new_value: newForm2033.version,
        },
        ],
        revNum: 0,
      }],
      __v: 0,
    };
    const newUser = {
      user: {
        testUser
      }
    };
    const received = await Form2033.logChangesAndUpdate(newForm2033.previousRecord, newForm2033, newUser);

    expect(received).toMatchObject(expectedRecord);
  });

  // When a rev is detected and save only is used we need to keep track of it
  it('Should edit and update the record via save only with a rev detected', async () => {

    const previousForm2033 = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      isRev: false,
      srl: '1',
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040'
      },
      previousRecord: {},
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Completed',
      user: testUser,
      __v: 0,
    };

    const formData = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      isRev: true,
      srl: '1',
      locked: false,
      ltcc: false,
      not_ltcc: {
        sqa: 'STD_342',
        esm_software_id: 'new ID'
      },
      previousRecord: {},
      rlm: {
        status: 'unassigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      save_only_rev: false,
      sme: {
        status: 'unassigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'assigned',
        date: testDate,
        user: testUser,
      },
      status: 'Pending',
      __v: 0,
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      isRev: true,
      srl: '1',
      locked: false,
      ltcc: false,
      not_ltcc: {
        sqa: 'STD_342',
        esm_software_id: 'new ID'
      },
      previousRecord: previousForm2033,
      rlm: {
        status: 'unassigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      save_only_rev: true,
      sme: {
        status: 'unassigned',
        date: testDate,
        user: testUser,
        valid_2033: ''
      },
      softwareowner: {
        status: 'assigned',
        date: testDate,
        user: testUser,
      },
      status: 'Pending',
      __v: 0,
    };

    const received = await Form2033.update(formData, testUser);

    expect(received).toMatchObject(expectedRecord);
  });

  it('Should edit and update the record to completion with a rev detected from save only', async () => {

    const previousForm2033 = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      isRev: false,
      srl: '1',
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        esm_software_id: '',
      },
      previousRecord: {},
      rejected: false,
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Completed',
      user: testUser,
      __v: 0,
    };
    // previousForm2033 = await Form2033.update(previousForm2033, testUser);

    const formData = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      isRev: false,
      srl: '1',
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'STD_342',
        esm_software_id: 'new ID'
      },
      previousRecord: previousForm2033,
      rejected: false,
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      save_only_rev: true,
      sme: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser,
      },
      status: 'SME Reviewing',
      user: testUser,
      __v: 0,
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      isRev: false,
      srl: '1',
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'STD_342',
        esm_software_id: 'new ID'
      },
      previousRecord: previousForm2033,
      rejected: false,
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      revision_history: [{
        date: testDate,
        fields: [{
          name: 'sqa',
          old_value: previousForm2033.not_ltcc.sqa,
          new_value: formData.not_ltcc.sqa,
        },
        {
          name: 'esm_software_id',
          old_value: previousForm2033.not_ltcc.esm_software_id,
          new_value: formData.not_ltcc.esm_software_id,
        }
        ],
        revNum: 1,
      }],
      save_only_rev: false,
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser,
      },
      status: 'Completed',
      user: testUser,
      __v: 1,
    };

    const received = await Form2033.update(formData, testUser);

    expect(received).toMatchObject(expectedRecord);
  });

  it('Should edit and REVERT', async () => {
    const previousForm2033 = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      isRev: false,
      srl: '1',
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'P1040',
        esm_software_id: '',
      },
      previousRecord: {},
      rejected: false,
      revertRecord: false,
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Completed',
      user: testUser,
      __v: 0,
    };

    const formData = {
      id: `F2033-${currentYear}-3`,
      isCompleted: true,
      isRev: false,
      srl: '1',
      locked: true,
      ltcc: false,
      not_ltcc: {
        sqa: 'STD_342',
        esm_software_id: 'new ID'
      },
      previousRecord: previousForm2033,
      rejected: false,
      revertRecord: true,
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      save_only_rev: false,
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes'
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser,
      },
      status: 'Completed',
      user: testUser,
      __v: 1,
    };

    const expectedRecord = previousForm2033;

    const received = await Form2033.update(formData, testUser);

    expect(received).toMatchObject(expectedRecord);
  });

  // Rejection process can happen at either the RLM or SME review step
  // RLM Rejection: Record is marked with "Pending Status"
  it('non-LTCC RLM Reviews and rejects record. Status "Pending" returned', async () => {
    const formData = {
      id: `F2033-${currentYear}-3`,
      locked: true,
      ltcc: false,
      rejected: false,
      rlm: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: 'No',
        invalid_reason: 'test'
      },
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'RLM Reviewing',
      ulda: {
        status: 'approved',
        date: testDate,
        user: testUser,
      }
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-3`,
      locked: true,
      ltcc: false,
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'No',
        invalid_reason: 'test'
      },
      rejected: true,
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      softwareowner: {
        status: 'unassigned',
        date: testDate,
        user: testUser
      },
      status: 'Pending',
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Rejection process can happen at either the RLM or DA or SME review step
  // DA Rejection: Record is marked with "Pending Status"
  it('non-LTCC DA Reviews and rejects record. Status "Pending" returned', async () => {
    const formData = {
      id: `F2033-${currentYear}-4`,
      isULDA: true,
      locked: true,
      ltcc: false,
      rejected: false,
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes',
        invalid_reason: 'test'
      },
      sme: {
        status: '',
        date: testDate,
        user: testUser
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'DA Reviewing',
      ulda: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: 'No',
        invalid_reason: 'test'
      }
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-4`,
      isULDA: true,
      locked: true,
      ltcc: false,
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes',
        invalid_reason: 'test'
      },
      rejected: true,
      sme: {
        status: '',
        date: testDate,
        user: testUser
      },
      softwareowner: {
        status: 'unassigned',
        date: testDate,
        user: testUser
      },
      status: 'Pending',
      ulda: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'No',
        invalid_reason: 'test'
      }
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // SME Rejection: Record is marked with "Pending Status"
  it('non-LTCC SME Reviews and rejects record. Status "Pending" returned', async () => {
    const formData = {
      id: `F2033-${currentYear}-4`,
      locked: true,
      ltcc: false,
      rejected: false,
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes',
      },
      sme: {
        status: 'assigned',
        date: testDate,
        user: testUser,
        valid_2033: 'No',
        invalid_reason: 'test'
      },
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'SME Reviewing',
      ulda: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes',
        invalid_reason: 'test'
      }
    };

    const expectedRecord = {
      id: `F2033-${currentYear}-4`,
      rlm: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes',
      },
      rejected: true,
      sme: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'No',
        invalid_reason: 'test'
      },
      softwareowner: {
        status: 'unassigned',
        date: testDate,
        user: testUser
      },
      status: 'Pending',
      ulda: {
        status: 'approved',
        date: testDate,
        user: testUser,
        valid_2033: 'Yes',
        invalid_reason: 'test'
      }
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Delete Form, updated record should return "Deleted" status in all cases (i.e. ltcc: true, legacy: "Yes", rejected: true', async () => {
    const formData = {
      deleted: 'Yes',
      id: `F2033-${currentYear}-3`,
      locked: true,
      legacy: 'Yes',
      ltcc: true,
      rejected: true,
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Pending',
    };

    const expectedRecord = {
      deleted: 'Yes',
      id: `F2033-${currentYear}-3`,
      locked: true,
      legacy: 'Yes',
      ltcc: true,
      rejected: true,
      softwareowner: {
        status: 'approved',
        date: testDate,
        user: testUser
      },
      status: 'Deleted',
    };

    const received = await Form2033.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });
});
