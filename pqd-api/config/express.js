import axios from 'axios';
import bodyParser from 'body-parser';
import compress from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import fileUpload from 'express-fileupload';
import helmet from 'helmet';
import httpStatus from 'http-status';
import cookieSession from 'cookie-session';
import passport from './oauth2.config';

import config from './config';
import api from '../server';
import { middlewareErrorLogger, middlewareLogger } from './winston';

// set the timeout for webservice requess to 10 seconds
axios.defaults.timeout = 20000;
axios.defaults.proxy = false;

const app = express();

// required for finding user's ip
app.enable('trust proxy');

// parse body params and attache them to req.body
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// compress all responses
app.use(compress());

// secure apps by setting various HTTP headers
app.use(helmet());

// inialize the session
app.use(
  cookieSession({
    name: config.origin,
    keys: [config.jwtSecret],
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  })
);

// parse the cookies that come in on requests and make them accessible
app.use(cookieParser());

// add login(), logout(), isAuthenticated(), isUnauthenticated()
app.use(passport.initialize());
app.use(passport.session());

// enable cors for local development and add auth headers
app.use(cors({
  origin: 'http://localhost:3000', // <-- for local machine development only
  credentials: true,
}));

// enable detailed API logging
if (config.env !== 'test') {
  app.use(middlewareLogger);
}

app.use(fileUpload({
  // 100mb limit on uploads
  abortOnLimit: true,
  limits: { fileSize: 100 * 1024 * 1024 },
}));

// mount all routes on /api path
app.use('/api', api);

// serve static assets like file uploads
app.use('/public', express.static('public'));

// catch 404 and forward to error handler
app.use((req, res) => {
  const err = new Error(`API not found (${req.url})`);
  return res.status(httpStatus.NOT_FOUND).json(err);
});

// Default error handling
app.use(middlewareErrorLogger);

export default app;
