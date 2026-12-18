import winston from 'winston';

const { colorize, combine, printf, timestamp } = winston.format;

const myFormat = printf(({ level, message, timestamp }) => {
  return `${timestamp} [${level}] ${message}`;
});

const logger = winston.createLogger({
  level: 'info',
  format: combine(
    timestamp(),
    colorize(),
    myFormat,
  ),
  transports: [
    new winston.transports.Console(),
  ],
});

export const middlewareLogger = (req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
};

export const middlewareErrorLogger = (req, res, next) => {
  logger.info(`${res.statusCode} ${req.method} ${req.url} ${res.responseTime}ms`);
  next();
};

export default logger;
