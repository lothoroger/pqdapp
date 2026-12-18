import Path from 'path';
import config from '../../../../config/config';
import Files from './file.model';

const { basePath } = config;

async function get(req, res, next) {
  const { id } = req.params;
  const dir = Path.join(basePath, id);

  Files.get(dir)
    .then((files) => res.json({ files }))
    .catch(next);
}

/**
 * saves the file with the specified name to the server
 */
function update(req, res, next) {
  const { id } = req.params;
  const dir = Path.join(basePath, id);

  Files.save(req.files.attachments, dir)
    .then(next)
    .catch(next);
}

/**
 * Deletes a specified file
 */
function remove(req, res, next) {
  const { id } = req.params;
  const filePath = Path.join(basePath, id, req.query.name);

  Files.deleteFile(filePath)
    .then(next)
    .catch(next);
}

export default {
  get,
  update,
  remove,
};
