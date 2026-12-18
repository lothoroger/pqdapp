import mongoose from 'mongoose';

import config from './config';
import winston from './winston';

const { env, mongo } = config;
let { database } = mongo;
const {
  host,
  password,
  port,
  user,
} = mongo;

// if testing, force the DB selection
if (env === 'test') {
  database = `${database}-test`;
}

// connect to the db
const db = mongoose.createConnection(
  `mongodb://${user}:${password}@${host}:${port}/${database}`,
  {
    useNewUrlParser: true,
    useFindAndModify: false,
    useUnifiedTopology: true,
    useCreateIndex: true,
  },
);

// no need to report successful DB connections while testing
if (env !== 'test') {
  db.on('connected', () => {
    winston.info(`Successfully connected to ${database}`);
  });
}

db.on('error', () => {
  winston.error(`FAILED to connect to ${database}`);
});

export default db;
