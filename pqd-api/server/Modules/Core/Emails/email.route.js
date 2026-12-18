import express from 'express';
import config from '../../../../config/config';
import emailTemplate from './email_template';
import { sendMail } from './email_queue';
import authController from '../../Auth/auth.controller';

const router = express.Router();

router.use(authController.isAuthenticated);

router.use('/test', (req, res) => {
  const email = emailTemplate({
    actionLink: config.url,
    message: `This is a test of the ${config.appName} email notification system`,
    userName: 'System The Tester',
  });

  sendMail('landon@lanl.gov', `Test ${config.appName} Email`, email);

  return res.send('OK');
});

export default router;
