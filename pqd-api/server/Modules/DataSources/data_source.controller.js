import ProjectDB from './project_db';
import ArchibusDB from './archibus_db';

function getProjects(req, res, next) {
  ProjectDB.getProjects()
    .then((projects) => res.json(projects))
    .catch(next);
}

function getTAs(req, res, next) {
  ArchibusDB.getTAs()
    .then((tas) => res.json(tas))
    .catch(next);
}

export default {
  getProjects,
  getTAs,
};
