import {
  it,
  expect,
  afterAll,
  beforeEach,
  describe,
  jest,
} from '@jest/globals';
import moment from 'moment';
import sql from 'mssql';
import db from '../../../../config/database';
import config from '../../../../config/test.config';
import User from '../../Core/Users/user.model';
import EmployeeApi from '../../Core/Users/employee_api';
import Form2033 from '../form2033.model';
import * as Emails from '../form2033.emails';

const testDate = moment().format('L');
const [user01, user02] = config.users;
const testUser = {
  z_number: user01.z_number,
  name: user01.name,
  group: user01.group,
  email: user01.email,
};
const otherUser = {
  z_number: user02.z_number,
  name: user02.name,
  group: user02.group,
  email: user02.email,
};

// Mock the employee lookup so approver changes resolve to the fake test users
jest.spyOn(EmployeeApi, 'getEmployee').mockImplementation((z_number) => {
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

// Spy on the email builders so we can see which email the workflow chose.
// Emails are never actually sent in the test environment.
const retiredSpy = jest.spyOn(Emails, 'retiredCompleted');
const completedSpy = jest.spyOn(Emails, 'SOandRLMCompleted');

beforeEach(() => {
  retiredSpy.mockClear();
  completedSpy.mockClear();
});

afterAll(async () => {
  sql.close();
  await Form2033.collection.drop();
  await User.collection.drop().catch(() => {});
  await db.close(true);
});

// A record that has finished approval
function completedRecord(id, software_state) {
  return {
    id,
    __v: 0,
    software_name: 'retired test',
    software_state,
    status: 'Completed',
    isCompleted: true,
    isRev: false,
    locked: true,
    ltcc: false,
    legacy: 'No',
    rfp: 'No',
    rejected: false,
    save_only_rev: false,
    softwareowner: { status: 'approved', date: testDate, user: testUser },
    rlm: { status: 'approved', date: testDate, user: testUser, valid_2033: 'Yes' },
    sme: { status: 'approved', date: testDate, user: testUser, valid_2033: 'Yes' },
  };
}

// A record waiting on the SME's final approval
function smeReviewingRecord(id, software_state) {
  return {
    id,
    software_name: 'retired test',
    software_state,
    status: 'SME Reviewing',
    isCompleted: false,
    locked: true,
    ltcc: false,
    legacy: 'No',
    rfp: 'No',
    // SOandRLMCompleted only builds an email for P1040 / STD_342 forms
    not_ltcc: { sqa: 'P1040', software_designation: 'Custom Developed' },
    software_type: 'CC',
    srl: 'No SRL',
    previousRecord: {},
    softwareowner: { status: 'approved', date: testDate, user: testUser },
    rlm: { status: 'approved', date: testDate, user: testUser, valid_2033: 'Yes' },
    sme: { status: 'assigned', date: testDate, user: testUser, valid_2033: '' },
  };
}

describe('Form 2033 retired emails', () => {
  it('sends retiredCompleted when a completed Retired form is saved with a changed approver', async () => {
    const id = 'F2033-RETIRED-1';
    await Form2033.collection.insertOne(completedRecord(id, 'Retired'));

    // change the RLM to a different person (z_number changes -> userChangeDetector is true)
    const formData = completedRecord(id, 'Retired');
    formData.rlm = { ...formData.rlm, user: otherUser };

    await Form2033.update(formData, testUser);

    expect(retiredSpy).toHaveBeenCalled();
    expect(completedSpy).not.toHaveBeenCalled();
  });

  it('does NOT send retiredCompleted when a completed Retired form is saved with no approver change', async () => {
    const id = 'F2033-RETIRED-2';
    await Form2033.collection.insertOne(completedRecord(id, 'Retired'));

    const formData = completedRecord(id, 'Retired');
    formData.software_name = 'retired test edited';

    await Form2033.update(formData, testUser);

    expect(retiredSpy).not.toHaveBeenCalled();
    expect(completedSpy).not.toHaveBeenCalled();
  });

  it('sends retiredCompleted instead of SOandRLMCompleted when the SME completes a Retired form', async () => {
    const id = 'F2033-RETIRED-3';
    await Form2033.collection.insertOne(smeReviewingRecord(id, 'Retired'));

    const formData = smeReviewingRecord(id, 'Retired');
    formData.sme = { ...formData.sme, valid_2033: 'Yes' };

    const received = await Form2033.update(formData, testUser);

    expect(received).toMatchObject({ id, status: 'Completed', isCompleted: true });
    expect(retiredSpy).toHaveBeenCalled();
    expect(completedSpy).not.toHaveBeenCalled();
  });

  it('sends retiredCompleted when the SME completes a Retired - Superseded form', async () => {
    const id = 'F2033-RETIRED-4';
    await Form2033.collection.insertOne(smeReviewingRecord(id, 'Retired - Superseded'));

    const formData = smeReviewingRecord(id, 'Retired - Superseded');
    formData.sme = { ...formData.sme, valid_2033: 'Yes' };

    const received = await Form2033.update(formData, testUser);

    expect(received).toMatchObject({ id, status: 'Completed' });
    expect(retiredSpy).toHaveBeenCalled();
    expect(completedSpy).not.toHaveBeenCalled();
  });

  it('still sends SOandRLMCompleted when the SME completes an Active form', async () => {
    const id = 'F2033-RETIRED-5';
    await Form2033.collection.insertOne(smeReviewingRecord(id, 'Active'));

    const formData = smeReviewingRecord(id, 'Active');
    formData.sme = { ...formData.sme, valid_2033: 'Yes' };

    const received = await Form2033.update(formData, testUser);

    expect(received).toMatchObject({ id, status: 'Completed' });
    expect(completedSpy).toHaveBeenCalled();
    expect(retiredSpy).not.toHaveBeenCalled();
  });
});
