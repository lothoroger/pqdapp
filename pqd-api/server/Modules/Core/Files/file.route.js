import express from 'express';

import fileCtrl from './file.controller';
import authController from '../../Auth/auth.controller';

const router = express.Router(); // eslint-disable-line new-cap

// add the authorization middlewares to each route
router.use(authController.isAuthenticated);

router.route('/:id')
  .get(fileCtrl.get)
  .post(
    fileCtrl.update,
    fileCtrl.get,
  )
  .delete(
    fileCtrl.remove,
    fileCtrl.get,
  );

export default router;
