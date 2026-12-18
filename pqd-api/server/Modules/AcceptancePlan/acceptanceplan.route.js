import express from 'express';

import authController from '../Auth/auth.controller';
import Acceptanceplan from './acceptanceplan.model';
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

    Acceptanceplan.getAll(user, role)
      .then((entries) => res.json(entries))
      .catch(next);
  });

router
  .route('/:id')
  // GET /:id
  .get((req, res, next) => {
    const { id } = req.params;

    Acceptanceplan.get(id)
      .then((entry) => res.json(entry))
      .catch(next);
  })
  // Delete /:id
  .delete((req, res, next) => {
    const { id } = req.params;
    Acceptanceplan.delete(id)
      .then((entry) => res.json(entry))
      .catch(next);
  });
router
  .route('/')
  // POST
  .post(
    authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES.TSME, USER_ROLES['Super Admin']] }),
    (req, res, next) => {
      const { user, body } = req;

      Acceptanceplan.add(body, user)
        .then((entry) => res.json(entry))
        .catch(next);
    }
  )

  // PUT /
  .put(
    authController.permit({
      allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES.TSME, USER_ROLES['Super Admin']],
    }),
    (req, res, next) => {
      const { user, body } = req;

      // parse the entry data
      // const data = JSON.parse(body.entry);

      Acceptanceplan.update(body, user)
        .then((entry) => res.json(entry))
        .catch(next);
    }
  );

router.route('/search')
  // POST
  .post(
    authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES.TSME, USER_ROLES['Super Admin']] }),
    (req, res, next) => {
      const { term } = req.body;

      Acceptanceplan.regexSearch(term)
        .then((record) => res.json(record))
        .catch(next);
    }
  );

// function advancedSearch(req, res, next) {
//   const data = req.body;
//
//   Acceptanceplan.advancedSearch(data)
//     .then((entries) => res.json(entries))
//     .catch(next);
// }

export default router;
