import express from 'express';

import authController from '../Auth/auth.controller';

import ExhibitHQC from './exhibit_hqc.model';
import { USER_ROLES } from '../Core/Users/user.model';

const router = express.Router();

router.use(authController.isAuthenticated);

router
  .route('/all')
  // GET /all
  .get((req, res, next) => {
    const {
      user,
      params: { role },
    } = req;

    ExhibitHQC.getAll(user, role)
      .then((entries) => res.json(entries))
      .catch(next);
  });

router
  .route('/:id')
  // GET /:id
  .get((req, res, next) => {
    const { id } = req.params;

    ExhibitHQC.get(id)
      .then((entry) => res.json(entry))
      .catch(next);
  });
router
  .route('/')
  // POST
  .post(
    authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES['Super Admin']] }),
    (req, res, next) => {
      const { user, body } = req;
      ExhibitHQC.add(body, user)
        .then((entry) => res.json(entry))
        .catch(next);
    }
  )

  // PUT /
  .put(
    authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES['Super Admin']] }),
    (req, res, next) => {
      const { user, body } = req;

      // parse the entry data
      // const data = JSON.parse(body.entry);

      ExhibitHQC.update(body, user)
        .then((entry) => res.json(entry))
        .catch(next);
    }
  );

export default router;
