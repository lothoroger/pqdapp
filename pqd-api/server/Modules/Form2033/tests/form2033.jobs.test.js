import 'regenerator-runtime/runtime.js'; // fixes 'regeneratorRuntime is not defined' errors on transformed stuff #annoyed
import moment from 'moment';
import * as emails from '../form2033.emails';
import { testRecords } from './test_data';
import { userNotificationAction } from '../form2033.jobs';
import { expect, it, jest, afterEach, afterAll } from '@jest/globals';
import Form2033 from '../form2033.model';
import db from '../../../../config/database';
import User from '../../Core/Users/user.model';
import sql from 'mssql';

const emailNoUndefined = {
  subject: expect.not.stringMatching(/.*undefined.*/),
  html: expect.not.stringMatching(/.*undefined.*/),
};

afterEach(() => { jest.clearAllMocks(); });

afterAll(async () => {
  sql.close();
  await Form2033.collection.drop();
  await User.collection.drop();
  await db.close(true);
});

const today = moment('2025-05-20 13:00:00');

it('Should send a User Pending Completion Action email reminder after 14 days from Review date on Pending status, __v:0, isCompleted, modulo 14, date difference is not equal', async () => {
  const emailSpypen = jest.spyOn(emails, 'userPendingCompletionEmail');
  await Form2033.insertMany(testRecords[0]);
  await userNotificationAction(today);
  expect(emailSpypen).toHaveBeenCalledTimes(2);
  expect(emailSpypen).toHaveBeenCalledWith({
    id: 'Form2033-2025-8',
    software_name: 'Record has been completed before but still Rev 0',
    softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' } },
    status: 'Pending',
    name: 'Rogelio',
    z_number: '336536'
  });
  expect(emailSpypen).toHaveBeenCalledWith({
    id: 'Form2033-2025-8',
    software_name: 'Record has been completed before but still Rev 0',
    softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' } },
    status: 'Pending',
    name: 'Constance',
    z_number: '382634'
  });
  expect(emailSpypen).toHaveReturnedWith(emailNoUndefined);
  await Form2033.deleteOne({ id: testRecords[0].id });
});

it('Should send User Review Required Reminder Action email reminder after 14 days from Review date on Pending status, __v:0, !isCompleted, modulo 14, date difference is not equal', async () => {
  const emailSpyrev = jest.spyOn(emails, 'userReviewRequiredEmail');
  await Form2033.insertMany(testRecords[1]);
  await userNotificationAction(today);

  if (testRecords[1].isULDA) {
    expect(emailSpyrev).toHaveBeenCalledTimes(3);
    expect(emailSpyrev).toHaveBeenCalledWith({
      id: 'Form2033-2025-1',
      software_name: 'TEstMay1at140pm',
      name: 'Delilah',
      z_number: '114047',
      ulda: { user: { z_number: '114047', name: 'Delilah Garcia' } },
      softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
      status: 'Pending'
    });
  } else {
    expect(emailSpyrev).toHaveBeenCalledTimes(2);
  }

  expect(emailSpyrev).toHaveBeenCalledWith({
    id: 'Form2033-2025-1',
    software_name: 'TEstMay1at140pm',
    softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
    name: 'Rogelio',
    z_number: '336536',
    status: 'Pending'
  });
  expect(emailSpyrev).toHaveBeenCalledWith({
    id: 'Form2033-2025-1',
    software_name: 'TEstMay1at140pm',
    name: 'Constance',
    z_number: '382634',
    rlm: { user: { z_number: '382634', name: 'Constance Helen Shutt' } },
    softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
    status: 'Pending'
  });

  expect(emailSpyrev).toHaveReturnedWith(emailNoUndefined);
  await Form2033.deleteOne({ id: testRecords[1].id });
});

it('Should send a User Review Required Reminder Action email reminder after 14 days from Review date on RLM Reviewing status, __v:0, !isCompleted, modulo 14, date difference is not equal', async () => {
  const emailSpyrev = jest.spyOn(emails, 'userReviewRequiredEmail');
  await Form2033.insertMany(testRecords[2]);
  await userNotificationAction(today);

  if (testRecords[2].isULDA) {
    expect(emailSpyrev).toHaveBeenCalledWith({
      id: 'Form2033-2025-2',
      software_name: 'TorunemailnotifyMay2',
      name: 'Rogelio',
      z_number: '336536',
      ulda: { user: { name: 'Rogelio Lotho', z_number: '336536' } },
      rlm: { user: { name: 'Rogelio Lotho', z_number: '336536' } },
      softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
      status: 'RLM Reviewing'
    });
    expect(emailSpyrev).toHaveBeenCalledTimes(3);
  } else {

    expect(emailSpyrev).toHaveBeenCalledTimes(2);
  }
  expect(emailSpyrev).toHaveBeenCalledWith({
    id: 'Form2033-2025-2',
    software_name: 'TorunemailnotifyMay2',
    name: 'Rogelio',
    z_number: '336536',
    softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
    rlm: { user: { name: 'Rogelio Lotho', z_number: '336536' } },
    status: 'RLM Reviewing'
  });
  expect(emailSpyrev).toHaveBeenCalledWith({
    id: 'Form2033-2025-2',
    software_name: 'TorunemailnotifyMay2',
    name: 'Rogelio',
    z_number: '336536',
    softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
    rlm: { user: { name: 'Rogelio Lotho', z_number: '336536' } },
    status: 'RLM Reviewing'
  });

  expect(emailSpyrev).toHaveReturnedWith(emailNoUndefined);
  await Form2033.deleteOne({ id: testRecords[2].id });
});

it('Should send a User Review Required Reminder Action email reminder after 14 days from Review date on RLM Reviewing status, DA has not been passed, !isCompleted, modulo 14, date difference is not equal', async () => {
  const emailSpyrev = jest.spyOn(emails, 'userReviewRequiredEmail');
  await Form2033.insertMany(testRecords[13]);
  await userNotificationAction(today);

  if (testRecords[13].isULDA) {
    expect(emailSpyrev).toHaveBeenCalledWith({
      id: 'Form2033-2025-13',
      software_name: 'RLM reviewing status but no DA',
      name: 'Rogelio',
      z_number: '336536',
      softwareowner: { user: { z_number: '114047', name: 'Delilah Garcia' }, status: 'approved' },
      rlm: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },

    });
    expect(emailSpyrev).toHaveBeenCalledTimes(3);
  } else {

    expect(emailSpyrev).toHaveBeenCalledTimes(2);
  }
  expect(emailSpyrev).toHaveBeenCalledWith({
    id: 'Form2033-2025-13',
    software_name: 'RLM reviewing status but no DA',
    name: 'Rogelio',
    z_number: '336536',
    softwareowner: { user: { z_number: '114047', name: 'Delilah Garcia' }, status: 'approved' },
    rlm: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
    status: 'RLM Reviewing'
  });
  expect(emailSpyrev).toHaveBeenCalledWith({
    id: 'Form2033-2025-13',
    software_name: 'RLM reviewing status but no DA',
    name: 'Rogelio',
    z_number: '336536',
    rlm: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
    softwareowner: { user: { z_number: '114047', name: 'Delilah Garcia' }, status: 'approved' },
    status: 'RLM Reviewing'
  });

  expect(emailSpyrev).toHaveReturnedWith(emailNoUndefined);
  await Form2033.deleteOne({ id: testRecords[13].id });
});

it('Should send a User Review Required Reminder Action email reminder after 14 days from Review date on DA Reviewing status, __v:0, !isCompleted, modulo 14, date difference is not equal', async () => {
  const emailSpyrev = jest.spyOn(emails, 'userReviewRequiredEmail');
  await Form2033.insertMany(testRecords[3]);
  await userNotificationAction(today);
  expect(emailSpyrev).toHaveBeenCalledTimes(3);

  expect(emailSpyrev).toHaveBeenCalledWith({
    id: 'Form2033-2025-3',
    software_name: 'May111pmtestforDAreview',
    softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
    rlm: { user: { name: 'Rogelio Lotho', z_number: '336536' } },
    ulda: { user: { name: 'Delilah Garcia', z_number: '114047' } },
    ulda_type: 'FDAR',
    status: 'DA Reviewing',
    name: 'Rogelio',
    z_number: '336536',
  });

  expect(emailSpyrev).toHaveBeenCalledWith({
    id: 'Form2033-2025-3',
    software_name: 'May111pmtestforDAreview',
    softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
    rlm: { user: { name: 'Rogelio Lotho', z_number: '336536' } },
    ulda: { user: { name: 'Delilah Garcia', z_number: '114047' } },
    ulda_type: 'FDAR',
    status: 'DA Reviewing',
    name: 'Rogelio',
    z_number: '336536',

  });

  expect(emailSpyrev).toHaveBeenCalledWith({
    id: 'Form2033-2025-3',
    software_name: 'May111pmtestforDAreview',
    softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'assigned' },
    rlm: { user: { name: 'Rogelio Lotho', z_number: '336536' } },
    ulda: { user: { name: 'Delilah Garcia', z_number: '114047' } },
    status: 'DA Reviewing',
    ulda_type: 'FDAR',
    name: 'Rogelio',
    z_number: '336536',
  });

  expect(emailSpyrev).toHaveReturnedWith(emailNoUndefined);
  await Form2033.deleteOne({ id: testRecords[3].id });
});

it('Should send an RFP Reviewing email reminder ', async () => {
  const emailSpyrev = jest.spyOn(emails, 'userRFPupdateEmail');
  await Form2033.insertMany(testRecords[4]);
  await userNotificationAction(today);

  expect(emailSpyrev).toHaveBeenCalledTimes(1);
  expect(emailSpyrev).toHaveBeenCalledWith({
    id: 'Form2033-2025-4',
    software_name: 'May13pmtestforRFPreview',
    status: 'RFP Reviewing',
    name: 'Rogelio',
    z_number: '336536',
    softwareowner: { user: { name: 'Rogelio Lotho', z_number: '336536' }, status: 'unassigned' },

  });
  await Form2033.deleteOne({ id: testRecords[4].id });
});

it('Should send the yearly Safety Software reminder for active safety software', async () => {
  const emailSpySafety = jest.spyOn(emails, 'userSafetySoftwareEmail');
  await Form2033.insertMany(testRecords[5]);
  await userNotificationAction(today);

  expect(emailSpySafety).toHaveBeenCalledTimes(2);
  expect(emailSpySafety).toHaveBeenCalledWith(expect.objectContaining({
    id: 'Form2033-2025-5',
    software_name: 'Jun14forSafetySoftware',
  }));
  expect(emailSpySafety).toHaveReturnedWith(emailNoUndefined);
  await Form2033.deleteOne({ id: testRecords[5].id });
});

it.each(['Retired', 'Retired - Superseded'])(
  'Should NOT send the yearly Safety Software reminder when software is %s',
  async (softwareState) => {
    const emailSpySafety = jest.spyOn(emails, 'userSafetySoftwareEmail');
    const id = `Form2033-2025-5-${softwareState.replace(/\W+/g, '')}`;
    await Form2033.insertMany({ ...testRecords[5], id, software_state: softwareState });
    await userNotificationAction(today);

    expect(emailSpySafety).not.toHaveBeenCalled();
    await Form2033.deleteOne({ id });
  },
);
