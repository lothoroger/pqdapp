import express from 'express';

import reportCtrl from './reports.controller';
import authController from '../Auth/auth.controller';

const router = express.Router();

router.use(authController.isAuthenticated);

/**
 * Saved Reports Routes
 */

router.route('/all').get(reportCtrl.getAllReports);
router.route('/')
  .post(reportCtrl.saveReport)
  .put(reportCtrl.updateReport);

router.route('/run')
  .post(
    reportCtrl.runReport,
  );

router.route('/:id')
  .get(reportCtrl.getReport)
  .delete(reportCtrl.deleteReport);

export default router;
