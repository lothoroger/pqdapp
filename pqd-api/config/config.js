import Joi from 'joi';
import path from 'path';
import secureEnv from 'secure-env';
import pkg from '../package.json';

// require and configure dotenv, will load vars in .env in PROCESS.ENV
const decryptedVars = secureEnv({ secret: pkg.token });

// define validation for all the env vars
const envVarsSchema = Joi.object({
  APP_NAME: Joi.string()
    .required()
    .description('The name of the application'),
  CLIENT_ID: Joi.string()
    .required()
    .description('The ID of the OAuth 2.0 client'),
  CLIENT_SECRET: Joi.string()
    .required()
    .description('The Secret of the OAuth 2.0 client'),
  CLIENT_CALLBACK: Joi.string()
    .required()
    .description('The Callback URL for Auth 2.0 client'),
  CQ_API_KEY: Joi.string()
    .required()
    .description('The cq api for is TSME role active'),
  EMP_DB_USER: Joi.string()
    .required()
    .description('A user for EnterpriseData is required to read employee data'),
  EMP_DB_PW: Joi.string()
    .required()
    .description('A password for EnterpriseData is required to read employee data'),
  EMP_DB_SERVER: Joi.string()
    .required()
    .description('A server for EnterpriseData is required to read employee data'),
  JWT_SECRET: Joi.string()
    .required()
    .description('JWT Secret required to sign'),
  NODE_ENV: Joi.string()
    .allow('development', 'production', 'test', 'provision')
    .default('development'),
  MONGOOSE_DEBUG: Joi.boolean()
    .when('NODE_ENV', {
      is: Joi.string().equal('development'),
      then: Joi.boolean().default(true),
      otherwise: Joi.boolean().default(false),
    }),
  MONGO_USER: Joi.string()
    .required()
    .description('The user for the app database'),
  MONGO_PASSWORD: Joi.string()
    .required()
    .description('The password for the app database'),
  MONGO_HOST: Joi.string()
    .required()
    .description('The host serving the app database'),
  MONGO_PORT: Joi.number()
    .default(27017),
  MONGO_DB: Joi.string()
    .required()
    .description('The app DB name'),
  ORIGIN: Joi.string()
    .required()
    .description('The host URL'),
  PORT: Joi.number().required(),
  WEBSERVICES_URL: Joi.string()
    .required()
    .description('The base url for webservies like Weblogin and User Accounts'),
}).unknown()
  .required();

// validate the configuriation
const { error, value: envVars } = envVarsSchema.validate(decryptedVars);
if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

// force NODE_ENV to test if a Jest worker is present
if (process.env.JEST_WORKER_ID) {
  envVars.NODE_ENV = 'test';
}

const config = {
  accessMustBeGranted: false,
  apiBase: 'api',
  appName: envVars.APP_NAME,
  basePath: path.join(process.cwd(), 'public'),
  cleanupInterval: 90, // in days
  clientID: envVars.CLIENT_ID,
  clientSecret: envVars.CLIENT_SECRET,
  clientCallback: envVars.CLIENT_CALLBACK,
  employeeDB: {
    user: envVars.EMP_DB_USER,
    password: envVars.EMP_DB_PW,
    server: envVars.EMP_DB_SERVER,
  },
  cqAPIKey: envVars.CQ_API_KEY,
  env: envVars.NODE_ENV,
  jwtSecret: envVars.JWT_SECRET,
  mongo: {
    host: envVars.MONGO_HOST,
    port: envVars.MONGO_PORT,
    user: envVars.MONGO_USER,
    password: envVars.MONGO_PASSWORD,
    database: envVars.MONGO_DB,
  },
  origin: envVars.ORIGIN,
  mongooseDebug: envVars.MONGOOSE_DEBUG,
  port: envVars.PORT,
  url: envVars.ORIGIN,
  webservices: envVars.WEBSERVICES_URL,
};

export default config;
