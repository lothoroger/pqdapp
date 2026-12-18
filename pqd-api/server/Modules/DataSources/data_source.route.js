import express from 'express';

import DataSourceCtrl from './data_source.controller';
import authController from '../Auth/auth.controller';

const router = express.Router();

router.use(authController.isAuthenticated);

router.route('/projects')
  .get(DataSourceCtrl.getProjects);

router.route('/tas')
  .get(DataSourceCtrl.getTAs);

export default router;
