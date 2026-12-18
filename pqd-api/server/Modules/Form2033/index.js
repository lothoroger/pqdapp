import schedule from 'node-schedule';
import config from '../../../config/config';
import routes from '../Form2033/form2033.route';
import { userNotificationAction } from './form2033.jobs';

// Log a message
function logMessage(message) {
  if (config.env !== 'test') {
    console.log(message);
  }
}
const devOverride = false;
const daily = '0 5 * * *';
/***
 * Runs jobs functions and reports any
 * errors via email
 * @param {String} frequency How often to run, daily
 * @param {Function} log A function that outputs message
 */
export async function runJobs(frequency, log = logMessage) {
  await userNotificationAction();
}

if (devOverride || config.env === 'production') {
  schedule.scheduleJob(daily, () => runJobs('daily'));
}

export default routes;
