/* eslint-disable max-len */
import moment from 'moment';
import config from '../../../config/config';
import EmailQueue from '../Core/Emails/email_queue';
import Form2033 from './form2033.model';
import {
  userPendingCompletionEmail,
  userUpdatePendingCompletionEmail,
  userReviewRequiredEmail,
  userRFPupdateEmail,
  userSafetySoftwareEmail,
} from './form2033.emails';

// Log a message
function log(message) {
  if (config.env !== 'test') {
    console.log(message);
  }
}

export async function userNotificationAction(testDate) {
  log('Starting After 7/14/90/365 Days Reminder');
  const emailQueue = new EmailQueue();
  const today = moment(testDate).startOf('day');
  const form2033s = await Form2033.find({
    status: { $ne: 'Deleted' },
  }).lean().exec();
  const emailIntervals = (differenceDate, initialInteval, reminderInterval) => {
    let numOfDays = initialInteval;
    while (differenceDate >= numOfDays) {
      if (differenceDate === numOfDays) {
        return true;
      }
      numOfDays += reminderInterval;
    }
  };

  await Promise.all(form2033s.map(async (record) => {
    const differenceDate = Math.abs(
      moment(record.updated).diff(today, 'days')
    );
    if (
      record.status === 'Pending' &&
      (!record.locked || record.rejected) &&
      !record.isCompleted &&
      emailIntervals(differenceDate, 7, 14)
    ) {
      await emailQueue.push(
        record.softwareowner,
        userPendingCompletionEmail,
        {
          id: record.id,
          software_name: record.software_name,
          softwareowner: record.softwareowner,
          status: record.status
        }
      );
      await emailQueue.push(record.rlm, userPendingCompletionEmail, {
        id: record.id,
        software_name: record.software_name,
        softwareowner: record.softwareowner,
        status: record.status
      });
    }

    if (
      record.status === 'Pending' &&
      (!record.locked || record.rejected) &&
      record.isCompleted &&
      emailIntervals(differenceDate, 7, 14)
    ) {
      await emailQueue.push(
        record.softwareowner,
        userUpdatePendingCompletionEmail,
        { id: record.id, software_name: record.software_name, softwareowner: record.softwareowner, status: record.status }
      );
      await emailQueue.push(record.rlm, userUpdatePendingCompletionEmail, {
        id: record.id,
        software_name: record.software_name,
        rlm: record.rlm,
        softwareowner: record.softwareowner,
        status: record.status

      });
    }

    if (
      record.status === 'Pending' &&
      record.locked &&
      record.softwareowner.status === 'assigned' &&
      emailIntervals(differenceDate, 7, 14)
    ) {
      await emailQueue.push(record.rlm, userReviewRequiredEmail, {
        id: record.id,
        software_name: record.software_name,
        rlm: record.rlm,
        softwareowner: record.softwareowner,
        status: record.status
      });
      if (record.ulda) {
        await emailQueue.push(record.ulda, userReviewRequiredEmail, {
          id: record.id,
          software_name: record.software_name,
          ulda: record.ulda,
          softwareowner: record.softwareowner,
          status: record.status
        });
      }
      await emailQueue.push(record.softwareowner, userReviewRequiredEmail, {
        id: record.id,
        software_name: record.software_name,
        softwareowner: record.softwareowner,
        status: record.status
      });
    }

    if (record.status === 'RLM Reviewing' &&
      emailIntervals(differenceDate, 7, 14)
    ) {
      await emailQueue.push(record.rlm, userReviewRequiredEmail, {
        id: record.id,
        software_name: record.software_name,
        softwareowner: record.softwareowner,
        status: record.status,
        rlm: record.rlm,
      });
      if (record.isULDA) {
        await emailQueue.push(record.ulda, userReviewRequiredEmail, {
          id: record.id,
          software_name: record.software_name,
          softwareowner: record.softwareowner,
          ulda: record.ulda,
          ulda_type: record.ulda_type,
          status: record.status,
          rlm: record.rlm,
        });
      }
      await emailQueue.push(record.softwareowner, userReviewRequiredEmail, {
        id: record.id,
        software_name: record.software_name,
        softwareowner: record.softwareowner,
        status: record.status,
        rlm: record.rlm,
      });
    }
    if (record.status === 'DA Reviewing' &&
      emailIntervals(differenceDate, 7, 14)
    ) {
      await emailQueue.push(record.rlm, userReviewRequiredEmail, {
        id: record.id,
        software_name: record.software_name,
        softwareowner: record.softwareowner,
        status: record.status,
        ulda: record.ulda,
        ulda_type: record.ulda_type,
        rlm: record.rlm,
      });
      await emailQueue.push(record.ulda, userReviewRequiredEmail, {
        id: record.id,
        software_name: record.software_name,
        softwareowner: record.softwareowner,
        ulda: record.ulda,
        ulda_type: record.ulda_type,
        status: record.status,
        rlm: record.rlm,
      });
      await emailQueue.push(record.softwareowner, userReviewRequiredEmail, {
        id: record.id,
        software_name: record.software_name,
        softwareowner: record.softwareowner,
        status: record.status,
        ulda: record.ulda,
        ulda_type: record.ulda_type,
        rlm: record.rlm,
      });
    }
    if (
      record.status === 'RFP Reviewing' &&
      emailIntervals(differenceDate, 90, 14)
    ) {
      await emailQueue.push(record.softwareowner, userRFPupdateEmail, {
        id: record.id,
        software_name: record.software_name,
        status: record.status,
        softwareowner: record.softwareowner
      });
    }
      if (
      emailIntervals(differenceDate, 365, 14) &&
      (record.software_type === 'SSS' ||
        record.software_type === 'SHADS' ||
        record.software_type ===  'SS' ||
        record.software_type === 'SMACS')
    ) {
      // Retired software no longer needs the annual safety software reminder
      if (!['Retired', 'Retired - Superseded'].includes(record.software_state)) {
           await emailQueue.push(record.softwareowner, userSafetySoftwareEmail, {
          id: record.id,
          software_name: record.software_name,
          softwareowner: record.softwareowner,
          status: record.status
        });
          console.log('log dec 14 at 109 sending to rlm ', record.id);
        await emailQueue.push(record.rlm, userSafetySoftwareEmail, {
          id: record.id,
          software_name: record.software_name,
          rlm: record.rlm,
          softwareowner: record.softwareowner,
          status: record.status
        });
      }
    }
  }));

  emailQueue.sendAll();
  log('Day 7/14/90/365 Notification job done');
}
