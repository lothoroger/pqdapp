import User from './user.model';

function add(req, res, next) {
  const formData = req.body;

  return User.add(formData)
    .then((user) => res.json(user))
    .catch(next);
}

function addRole(req, res, next) {
  const { z_number } = req.params;
  const { role } = req.body;

  return User.addRole(z_number, role)
    .then((user) => res.json({ user }))
    .catch(next);
}

function setRoles(req, res, next) {
  const { z_number, roles } = req.body;
  return User.setRoles(z_number, roles)
    .then((user) => res.json({ user }))
    .catch(next);
}

function deleteRole(req, res, next) {
  const { z_number } = req.params;
  const { role } = req.body;

  return User.deleteRole(z_number, role)
    .then((user) => res.json({ user }))
    .catch(next);
}

function get(req, res, next) {
  const { z_number } = req.params;

  return User.get(z_number)
    .then((user) => res.json(user))
    .catch(next);
}

function getAll(req, res, next) {
  return User.getAll()
    .then((users) => res.json(users))
    .catch(next);
}

function getRole(req, res, next) {
  const { role } = req.body;

  return User.findByRole(role)
    .then((users) => res.json({ users }))
    .catch(next);
}

function remove(req, res, next) {
  const { z_number } = req.params;

  return User.deleteOne({ z_number })
    .then(() => res.send('OK'))
    .catch(next);
}

function search(req, res, next) {
  const { term } = req.body;

  return User.search(term)
    .then((results) => res.json(results))
    .catch(next);
}

function trainingCheck(req, res, next) {
  const { curricula, z_number } = req.body;

  // if no z_number is provided return an error
  if (!z_number) {
    res.status(400);
    return res.send('NOZNUMBER');
  }

  return User.trainingCheck(z_number, curricula)
    .then((result) => res.send(result))
    .catch(next);
}

export default {
  add,
  addRole,
  setRoles,
  deleteRole,
  get,
  getAll,
  getRole,
  remove,
  search,
  trainingCheck,
};
