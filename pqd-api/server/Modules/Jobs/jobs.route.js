import express from 'express';
import authController from '../Auth/auth.controller';
import * as form2033Jobs from '../Form2033/form2033.jobs';

const router = express.Router();

router.use(authController.isAuthenticated);

router.route('/day-14-notifications')
  .get((req, res, next) => {
    form2033Jobs.userNotificationAction();
    res.send('OK');
  });

export default router;
