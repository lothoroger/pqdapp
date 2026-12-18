import nodemailer from 'nodemailer';
import config from './config';

const { appName, env } = config;
const from = `${appName}-no-reply@lanl.gov`;
const testEmail = 'landon@lanl.gov, rlotho@lanl.gov';
const sendEmails = env !== 'test';
// const sendEmails = true; // for testing emails sent

// configure nodemailer
const transport = nodemailer.createTransport({
  host: 'mail.lanl.gov',
  port: '25',
});

export {
  from,
  sendEmails,
  testEmail,
  transport,
};
