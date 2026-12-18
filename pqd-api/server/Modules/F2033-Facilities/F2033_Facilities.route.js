import express from 'express';
import F2033Facilities from './F2033_Facilities.model';

import authController from '../Auth/auth.controller';

const router = express.Router();

router.use(authController.isAuthenticated);

router
  .route('/')
  .post((req, res, next) => {
    const { user, body } = req;
    F2033Facilities.add(body, user)
      .then((entry) => res.json(entry))
      .catch(next);
  })

  .put((req, res, next) => {
    const { user, body } = req;
    F2033Facilities.update(body, user)
      .then((entry) => res.json(entry))
      .catch(next);
  });

router.route('/all').get((req, res, next) => {
  const {
    user,
    params: { role },
  } = req;

  F2033Facilities.getAll(user, role)
    .then((entries) => res.json(entries))
    .catch(next);
});

router.route('/:id').get((req, res, next) => {
  const { id } = req.params;
  F2033Facilities.get(id)
    .then((entry) => res.json(entry))
    .catch(next);
});

export default router;
