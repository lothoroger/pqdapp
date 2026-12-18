import User from '../Core/Users/user.model';
import Reports from './reports.model';

/**
 * Save reports functions
 */

function saveReport(req, res, next) {
  const formData = req.body;
  const { z_number } = req.user;
  return User.saveReport(z_number, formData)
    .then((id) => res.json(id))
    .catch(next);
}

function getReport(req, res, next) {
  const { id } = req.params;

  return User.getReport(id)
    .then((report) => res.json(report))
    .catch(next);
}

function getAllReports(req, res, next) {
  const { z_number } = req.user;
  return User.getAllReports(z_number)
    .then((report) => res.json(report))
    .catch(next);
}

function updateReport(req, res, next) {
  const formData = req.body;
  const { z_number } = req.user;
  return User.updateReport(z_number, formData)
    .then(() => res.send('OK'))
    .catch(next);
}

function deleteReport(req, res, next) {
  const { id } = req.params;
  const { z_number } = req.user;

  return User.deleteReport(z_number, id)
    .then(() => res.send('OK'))
    .catch(next);
}

function runReport(req, res, next) {
  // build the query
  const { body } = req;

  Reports.run(body)
    .then((results) => res.json(results))
    .catch(next);
}

export default {
  saveReport,
  getReport,
  getAllReports,
  updateReport,
  deleteReport,
  runReport,
};
