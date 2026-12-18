import { it, expect, afterAll, describe, jest } from '@jest/globals';
import moment from 'moment';
import db from '../../../../config/database';
import config from '../../../../config/test.config';
import AcceptancePlan from '../acceptanceplan.model';
import ExhibitH from '../../ExhibitH/exhibit_h.model';
import ExhibitHQC from '../../ExhibitH-QC/exhibit_hqc.model';
import User from '../../Core/Users/user.model';
import sql from 'mssql';

// const testDate = moment().format('L');
const testUser = {
  z_number: config.z_number,
  name: 'Test Name',
  group: 'Test-Group',
};
const currentYear = moment().year();

afterAll(async () => {
  sql.close();
  await AcceptancePlan.collection.drop();
  await ExhibitH.collection.drop();
  await ExhibitHQC.collection.drop();
  await User.collection.drop();
  await db.close(true);
});

describe('Acceptance Plan WorkFlow', () => {

  it('Should create a record with form data acc_id, id, tsme, FD102', async () => {
    const formData = {
      add_user_one: testUser,
      add_user_two: testUser,
      id: `EXH-${currentYear}-1`,
      acc_id: `ACC-${currentYear}-1`,
      FD102: { other_comments: 'test' },
      fd: 'FD102',
      locked: true,
      om: testUser,
      ncrc: testUser,
      user: testUser
    };

    const expectedRecord = {
      acc_id: `ACC-${currentYear}-1`,
      add_user_one: testUser,
      add_user_two: testUser,
      fd: 'FD102',
      FD102: { other_comments: 'test' },
      id: `EXH-${currentYear}-1`,
      locked: true,
      om: testUser,
      ncrc: testUser,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      }
    };
    AcceptancePlan.clauseChecker = jest.fn();
    const recieved = await AcceptancePlan.add(formData, testUser);
    expect(recieved).toMatchObject(expectedRecord);
  });

  it('Should create a record with oversight verification and mock clauseChecker function to be called once with the formData and ID inputs', async () => {
    const formData = {
      id: `EXH-${currentYear}-2`,
      acc_id: `ACC-${currentYear}-2`,
      FD102: {
        tier_two_attr_1: { Attribute: true }
      },
      fd: 'FD102',
      locked: true,
    };

    const expectedRecord = {
      id: `EXH-${currentYear}-2`,
      acc_id: `ACC-${currentYear}-2`,
      FD102: {
        tier_two_attr_1: { Attribute: true }
      },
      fd: 'FD102',
      locked: true,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      }
    };

    const clauseChecker = AcceptancePlan.clauseChecker = jest.fn();

    const recieved = await AcceptancePlan.add(formData, testUser);
    expect(clauseChecker).toHaveBeenCalledTimes(1);
    expect(clauseChecker).toHaveBeenCalledWith(formData, formData.id);
    expect(recieved).toMatchObject(expectedRecord);
  });

  it('Should update an existing record and submit again and mock clauseChecker func', async () => {
    const formData = {
      id: `EXH-${currentYear}-1`,
      acc_id: `ACC-${currentYear}-1`,
      FD102: { other_comments: 'test' },
      fd: 'FD103',
      FD103: {
        tier_one_questions: { Oversight: true },
        tier_proc_comments_2: 'test',
        tier_one_comments_2: 'test',
      },
      locked: true,
      tsme: {
        user: testUser,
      }
    };

    const expectedRecord = {
      id: `EXH-${currentYear}-1`,
      acc_id: `ACC-${currentYear}-1`,
      FD102: { other_comments: 'test' },
      fd: 'FD103',
      FD103: {
        tier_one_questions: { Oversight: true },
        tier_proc_comments_2: 'test',
        tier_one_comments_2: 'test',
      },
      locked: true,
      status: 'Approved',
    };
    const clauseChecker = AcceptancePlan.clauseChecker = jest.fn();
    const received = await AcceptancePlan.update(formData, testUser);
    expect(clauseChecker).toHaveBeenCalledTimes(1);
    expect(clauseChecker).toHaveBeenCalledWith(formData, formData.id);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Acceptance plan workflow for save only tsme object has no nested "user:" key', async () => {
    const formData = {
      id: `EXH-${currentYear}-1`,
      acc_id: `ACC-${currentYear}-1`,
      FD102: { other_comments: 'test' },
      fd: 'FD103',
      FD103: {
        tier_one_questions: { Oversight: true },
        tier_proc_comments_2: 'test',
        tier_one_comments_2: 'test',
      },
      locked: false,
      status: 'Pending',
      tsme: testUser
    };

    const expectedRecord = {
      id: `EXH-${currentYear}-1`,
      acc_id: `ACC-${currentYear}-1`,
      FD102: { other_comments: 'test' },
      fd: 'FD103',
      FD103: {
        tier_one_questions: { Oversight: true },
        tier_proc_comments_2: 'test',
        tier_one_comments_2: 'test',
      },
      locked: false,
      status: 'Pending',
      tsme: {
        user: testUser
      }
    };
    const received = await AcceptancePlan.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Test FD104 multi-row inputs when a new record is submitted', async () => {
    const formData = {
      id: `EXH-${currentYear}-3`,
      acc_id: `ACC-${currentYear}-3`,
      FD102: {
        items: [
          {
            item_desc: 'ITEM TEST 1',
            item_attr: 'ATTR TEST 1',
            acc_crit: 'Acceptance Criteria 1',
            meth_acc: { Source: true }
          },
          {
            item_desc: 'ITEM TEST 2',
            item_attr: 'ATTR TEST 2',
            acc_crit: 'Acceptance Criteria 2',
            meth_acc: { LANL: true }
          },
        ],
        other_comments: 'test'
      },
      fd: 'FD102',
      locked: true,
    };

    const expectedRecord = {
      id: `EXH-${currentYear}-3`,
      acc_id: `ACC-${currentYear}-3`,
      FD102: {
        items: [
          {
            item_desc: 'ITEM TEST 1',
            item_attr: 'ATTR TEST 1',
            acc_crit: 'Acceptance Criteria 1',
            meth_acc: { Source: true }
          },
          {
            item_desc: 'ITEM TEST 2',
            item_attr: 'ATTR TEST 2',
            acc_crit: 'Acceptance Criteria 2',
            meth_acc: { LANL: true }
          },
        ],
        other_comments: 'test'
      },
      fd: 'FD102',
      locked: true,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      }
    };

    const received = await AcceptancePlan.add(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Test FD104 multi-row inputs when a new record is submitted', async () => {
    const formData = {
      id: `EXH-${currentYear}-4`,
      acc_id: `ACC-${currentYear}-4`,
      FD104: {
        receipts: [
          {
            characteristic_id: 'test 1',
            comment: 'comments 1'
          },
          {
            characteristic_id: 'test 2',
            comment: 'comments 2'
          },
        ],
      },
      fd: 'FD104',
      locked: true,
    };

    const expectedRecord = {
      id: `EXH-${currentYear}-4`,
      acc_id: `ACC-${currentYear}-4`,
      FD104: {
        receipts: [
          {
            characteristic_id: 'test 1',
            comment: 'comments 1'
          },
          {
            characteristic_id: 'test 2',
            comment: 'comments 2'
          },
        ],
      },
      fd: 'FD104',
      locked: true,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      }
    };

    const received = await AcceptancePlan.add(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });
});
