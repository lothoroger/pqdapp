import express from 'express';

import authController from '../../Auth/auth.controller';
import userCtrl from './user.controller';
import { USER_ROLES } from './user.model';

const router = express.Router();

router.use(authController.isAuthenticated);

router.route('/search')
  .post(userCtrl.search);

router.route('/')
  .get(userCtrl.getAll)
  .post(
    authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES['F2033 Admin'], USER_ROLES['Super Admin'], USER_ROLES.developer] }),
    userCtrl.add,
  );

router.route('/role')
  .get(userCtrl.getRole);

router.route('/training-check')
  .post(userCtrl.trainingCheck);

router.route('/:z_number')
  .get(userCtrl.get)
  .delete(
    authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES['F2033 Admin'], USER_ROLES['Super Admin'], USER_ROLES.developer] }),
    userCtrl.remove,
  );

router.route('/role/:z_number')
  .put(
    authController.permit({ aallowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES['F2033 Admin'], USER_ROLES['Super Admin'], USER_ROLES.developer] }),
    userCtrl.addRole,
  )
  .delete(
    authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES['F2033 Admin'], USER_ROLES['Super Admin'], USER_ROLES.developer] }),
    userCtrl.deleteRole,
  );

if (process.env !== 'production') {
  router.route('/:z_number')
    .post(
      authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES['F2033 Admin'], USER_ROLES['Super Admin'], USER_ROLES.developer] }),
      userCtrl.setRoles,
    );
}

export default router;
