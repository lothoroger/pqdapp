import 'regenerator-runtime/runtime.js'; // fixes 'regeneratorRuntime is not defined' errors on async transformed functions
import mongoose from 'mongoose';
import util from 'util';

// config should be imported before importing any other file
import app from './config/express';
import config from './config/config';
import winston from './config/winston';

const debug = require('debug')('express-mongoose-es6-rest-api:index');

// print mongoose logs in dev env
if (config.MONGOOSE_DEBUG) {
  mongoose.set('debug', (collectionName, method, query, doc) => {
    debug(`${collectionName}.${method}`, util.inspect(query, false, 20), doc);
  });
}

// start the server unless in the test environment
if (config.env !== 'test') {
  app.listen(config.port, () => {
    winston.info(`Server started on port ${config.port} (${config.env})`); // eslint-disable-line no-console
  });
}

export default app;
