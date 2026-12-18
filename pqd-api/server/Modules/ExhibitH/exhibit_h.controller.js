
/**
 * I'm trying something new with this module.  All routing/controlling code is
 * now in exhibit_h.route.js
 */

// import ExhibitH from './exhibit_h.model';

// function add(req, res, next) {
//   const { user, body: data } = req;

//   // parse the entry data
//   const entry = JSON.parse(data.entry);

//   // get the files
//   let files = req.files?.uploads;
//   if (files && !Array.isArray(files)) {
//     files = [files];
//   }

//   ExhibitH.add(entry, user, files)
//     .then((entry) => res.json(entry))
//     .catch(next);
// }

// function get(req, res, next) {
//   const { id } = req.params;

//   ExhibitH.get(id)
//     .then((entry) => res.json(entry))
//     .catch(next);
// }

// function getAll(req, res, next) {
//   const {
//     user,
//     params: { role },
//   } = req;

//   ExhibitH.getAll(user, role)
//     .then((entries) => res.json(entries))
//     .catch(next);
// }

// function update(req, res, next) {
//   const { body: data, user } = req;

//   // parse the entry data
//   const entry = JSON.parse(data.entry);

//   // get the files
//   let files = req.files?.uploads;
//   if (files && !Array.isArray(files)) {
//     files = [files];
//   }

//   ExhibitH.update(entry, files, user)
//     .then((entry) => res.json(entry))
//     .catch(next);
// }

// function cancel(req, res, next) {
//   const { id } = req.params;

//   ExhibitH.cancel(id)
//     .then((entry) => res.json(entry))
//     .catch(next);
// }

// function search(req, res, next) {
//   const { term } = req.body;

//   ExhibitH.regexSearch(term)
//     .then((entries) => res.json(entries))
//     .catch(next);
// }

// function advancedSearch(req, res, next) {
//   const data = req.body;

//   ExhibitH.advancedSearch(data)
//     .then((entries) => res.json(entries))
//     .catch(next);
// }

// export default {
//   add,
//   advancedSearch,
//   cancel,
//   get,
//   getAll,
//   update,
//   removeAttachment,
//   search,
// };
