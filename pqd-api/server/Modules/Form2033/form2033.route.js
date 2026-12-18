import express from 'express';
import Form2033 from './form2033.model';
import authController from '../Auth/auth.controller';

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

    Form2033.getAll(user, role)
      .then((records) => res.json(records))
      .catch(next);
  });

router
  .route('/:id')
  // GET /:id
  .get((req, res, next) => {
    const { id } = req.params;

    Form2033.get(id)
      .then((record) => res.json(record))
      .catch(next);
  })
  // Delete /:id
  .delete((req, res, next) => {
    const { id } = req.params;
    Form2033.delete(id)
      .then((record) => res.json(record))
      .catch(next);
  });
router
  .route('/')
  // POST
  .post(
    (req, res, next) => {
      const { user, body } = req;
      Form2033.add(body, user)
        .then((record) => res.json(record))
        .catch(next);
    }
  )

  // PUT /
  .put(
    (req, res, next) => {
      const { user, body } = req;

      // parse the record data
      // const data = JSON.parse(body.record);

      Form2033.update(body, user)
        .then((record) => res.json(record))
        .catch(next);
    }
  );

router.route('/search')
  // POST
  .post(
    (req, res, next) => {
      const { term } = req.body;

      Form2033.regexSearch(term)
        .then((record) => res.json(record))
        .catch(next);
    }
  );

// function advancedSearch(req, res, next) {
//   const data = req.body;

//   Form2033.advancedSearch(data)
//     .then((entries) => res.json(entries))
//     .catch(next);
// }

export default router;
