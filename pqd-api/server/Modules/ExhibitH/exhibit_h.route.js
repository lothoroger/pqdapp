import express from 'express';

import authController from '../Auth/auth.controller';

import ExhibitH from './exhibit_h.model';
import { USER_ROLES } from '../Core/Users/user.model';

const router = express.Router();

router.use(authController.isAuthenticated);

router.route('/all')
  // GET /all
  .get(
    (req, res, next) => {
      const { user, params: { role } } = req;

      ExhibitH.getAll(user, role)
        .then((entries) => res.json(entries))
        .catch(next);
    }
  );

router.route('/:id')
  // GET /:id
  .get(
    (req, res, next) => {
      const { id } = req.params;

      ExhibitH.get(id)
        .then((exhibit_H) => res.json(exhibit_H))
        .catch(next);
    }
  );

router.route('/')
  // POST
  .post(
    authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES.TSME, USER_ROLES['Super Admin']] }),
    (req, res, next) => {
      const { user, body } = req;

      // Attachment handling commented out in case its needed later
      // const formData = JSON.parse(body.exhibit_H);

      // let files = req.files?.uploads;
      // if (files && !Array.isArray(files)) {
      //   files = [files];
      // }

      ExhibitH.add(body, user)
        .then((exhibit_H) => res.json(exhibit_H))
        .catch(next);
    }
  )

  // PUT /
  .put(
    authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES.TSME, USER_ROLES['Super Admin']] }),
    (req, res, next) => {
      const { user, body } = req;

      // Attachment handling commented out in case its needed later
      const formData = JSON.parse(body.exhibit_H);

      // let files = req.files?.uploads;
      // if (files && !Array.isArray(files)) {
      //   files = [files];
      // }

      ExhibitH.update(formData, user)
        .then((exhibit_H) => res.json(exhibit_H))
        .catch(next);
    }
  );

router.route('/search')
  // POST
  .post(
    authController.permit({ allowedRoles: [USER_ROLES['ExhibitH & Accept Admin'], USER_ROLES.TSME, USER_ROLES['Super Admin']] }),
    (req, res, next) => {
      const { term } = req.body;

      ExhibitH.regexSearch(term)
        .then((exHs) => res.json(exHs))
        .catch(next);
    }
  );

// function advancedSearch(req, res, next) {
//   const data = req.body;

//   ExhibitH.advancedSearch(data)
//     .then((entries) => res.json(entries))
//     .catch(next);
// }

export default router;
