import 'regenerator-runtime/runtime'; // fixes 'regeneratorRuntime is not defined' errors on transformed stuff #annoyed
import {
  afterAll,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';

import config from '../../../../config/config';
import db from '../../../../config/database';
import testConfig from '../../../../config/test.config';
import EmailQueue from './email_queue';
import User from '../Users/user.model';
import EmployeeApi from '../Users/employee_api';
import sql from 'mssql';

// Mock the employee lookup so tests use the fake testConfig users
// instead of hitting the real employee database.
const mockGetEmployee = jest.fn((z_number) => {
  const found = testConfig.users.find((u) => u.z_number === z_number);
  if (!found) return Promise.resolve(null);

  const [first_name, ...rest] = found.name.split(' ');
  return Promise.resolve({
    z_number: found.z_number,
    first_name,
    last_name: rest.join(' '),
    full_name: found.name,
    email: found.email,
    group: found.group,
    division: null,
    ald: null,
    dd: null,
    rlm_znumber: '',
    rlm_name: '',
    rlm_group: '',
    term_date: null,
  });
});
jest.spyOn(EmployeeApi, 'getEmployee').mockImplementation(mockGetEmployee);

// test constants
const fromEmail = `${config.appName}-no-reply@lanl.gov`;
const testEmail = testConfig.users[0].email;
const [testFirstName] = testConfig.users[0].name.split(' ');
const testUser = {
  z_number: testConfig.users[0].z_number,
  name: testConfig.users[0].name,
  group: testConfig.users[0].group,
};

// test builder function
const emailBuilder = (props) => {
  const {
    name,
    z_number,
    t1,
    t2,
    t3,
  } = props;

  return {
    subject: 'Test Subject',
    html: `${name}, ${z_number}, ${t1}, ${t2}, ${t3}`,
  };
};

afterAll(async () => {
  sql.close();
  await User.collection.drop();
  db.close(true);
});

describe('Class EmailQueue', () => {
  const queue = new EmailQueue(
    { t3: 'test3', t4: 'test4' }, // user roles
    { t1: 'test1', t2: 'test2' }, // global email props
  );

  it('Should construct a new EmailQueue with the global email props and User roles', () => {
    expect(queue.userRoles).toEqual(['test3', 'test4']);
    expect(queue.globalProps).toEqual({ t1: 'test1', t2: 'test2' });
    expect(queue.emails).toEqual([]);
  });

  // parseRecipients()
  it('Should parse a recipient email as just an email', async () => {
    const received = await queue.parseRecipient(testEmail);
    const expected = { to: testEmail };
    expect(received).toEqual(expected);
  });

  it('Should parse a recipient user into name, email, and z_number', async () => {
    const user = { ...testUser, email: testEmail };
    const received = await queue.parseRecipient(user);
    const expected = {
      name: testFirstName,
      to: testEmail,
      z_number: testUser.z_number,
    };
    expect(received).toEqual(expected);
  });

  it('Should parse a recipient user into name, email, and z_number when no email in user object', async () => {
    const received = await queue.parseRecipient(testUser);
    const expected = {
      name: testFirstName,
      to: testEmail,
      z_number: testUser.z_number,
    };
    expect(received).toEqual(expected);
  });

  it('Should parse a recipient role into a list of emails for everyone with that role', async () => {
    await User.add({ z_number: testConfig.users[0].z_number, roles: ['test3'] });
    await User.add({ z_number: testConfig.users[1].z_number, roles: ['test3'] });
    await User.add({ z_number: testConfig.users[2].z_number, roles: ['test4'] });

    const received = await queue.parseRecipient('test3');
    const expected = { to: [testConfig.users[0].email, testConfig.users[1].email] };
    expect(received).toEqual(expected);
  });

  // push()
  it('Should build the email given a user with no email address and add it to the queue', async () => {
    await queue.push(testUser, emailBuilder, { t3: 'test3' });

    expect(queue.length).toEqual(1);
    expect(typeof queue.emails[0]).toEqual('function');
  });

  it(`The send function should send an email with global and local properties from ${fromEmail}`, () => {
    const expected = {
      from: fromEmail,
      to: testEmail,
      subject: 'Test Subject',
      html: `${testFirstName}, ${testUser.z_number}, test1, test2, test3`,
    };

    queue.emails.forEach((send) => {
      const received = send();
      expect(received).toEqual(expected);
    });
  });

  // flush()
  it('Should empty the queue when flush() is called', () => {
    queue.flush();
    expect(queue.length).toEqual(0);
  });

  // sendAll()
  it('Should send the emails by calling the send functions when sendAll() is called', () => {
    const send1 = jest.fn();
    const send2 = jest.fn();
    queue.emails.push(send1);
    queue.emails.push(send2);

    queue.sendAll();

    expect(send1).toBeCalled();
    expect(send2).toBeCalled();
  });

  it('Should flush the emails after sending them', () => {
    const send1 = jest.fn();
    const send2 = jest.fn();
    queue.emails.push(send1);
    queue.emails.push(send2);

    queue.sendAll();

    expect(queue.length).toEqual(0);
  });
});
