import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';

import User from './user.model';
import config from '../../../../config/test.config';
import db from '../../../../config/database';
import { employeeResult, employeeManagerResult } from './test_data';
import EmployeeApi from './employee_api';

const { z_number } = config;

afterAll(async () => {
  await User.collection.drop();
  await db.close(true);
});

describe('API functions', () => {
  beforeAll(() => {
    // mock up the employee and org fetch to use our hardcoded data
    const mockGetEmployee = jest.fn(
      (z_number) => {
        if (z_number === employeeManagerResult.z_number) {
          return Promise.resolve(employeeManagerResult);
        }
        return Promise.resolve(employeeResult);
      });
    jest.spyOn(EmployeeApi, 'getEmployee').mockImplementation(mockGetEmployee);

    // mock the employee search (formerly LDAP) to use hardcoded data.
    // Mirrors the real 4+ term rejection so that test still exercises it.
    const searchRecord = {
      email: employeeResult.email,
      firstname: employeeResult.first_name,
      group: employeeResult.group,
      z_number: employeeResult.z_number,
      lastname: employeeResult.last_name,
      name: employeeResult.full_name,
    };
    const mockEmployeeSearch = jest.fn((term) => {
      const sp_term = term.split(' ').filter((t) => t.length > 0);
      if (sp_term.length > 3) {
        throw new Error(400);
      }
      return Promise.resolve([searchRecord]);
    });
    jest.spyOn(EmployeeApi, 'employeeSearch').mockImplementation(mockEmployeeSearch);
  });

  it('should return a user with no roles', async () => {
    const testZnumber = '999999';
    const testRoles = await User.getRoles({ z_number: testZnumber });

    const expectedRecord = {
      z_number: testZnumber,
      roles: []
    };

    const received = {
      z_number: testZnumber,
      roles: testRoles,
    };

    expect(received).toMatchObject(expectedRecord);

  });

  it('Should create a new user and save it', async () => {
    const formData = {
      z_number,
      roles: ['test-1'],
    };

    await User.add(formData);

    const received = await User.findOne({ z_number }).lean();
    expect(received).toMatchObject(formData);
  });

  it('Should add roles to an existing user', async () => {
    const formData = {
      z_number,
      roles: ['test-2'],
    };

    await User.add(formData);

    const received = await User.findOne({ z_number }).lean();
    const expected = {
      z_number,
      roles: ['test-1', 'test-2'],
    };

    expect(received).toMatchObject(expected);
  });

  it('Should get a user from webservices and merge it with the DB record (ie. add roles)', async () => {
    const spy = jest.spyOn(User, 'getRoles');
    spy.mockResolvedValue(['test-1', 'test-2']);
    const recieved = await User.get(z_number);
    const expected = {
      ald: 'ALDBUS',
      dd: 'DDOPS',
      division: 'ADS-DO',
      email: 'testEmail01@lanl.gov',
      first_name: 'Test',
      group: 'ADS-MAS',
      name: 'Test Username01',
      rlm: {
        name: 'Test Username02',
        z_number: 'test02',
        group: 'ADS-MAS',
      },
      roles: ['test-1', 'test-2'],
      z_number: 'test01',
    };

    expect(recieved).toEqual(expected);
  });

  it('Should throw an error if the user cannout be found in the webservices', async () => {
    try {
      await User.get('xxxxxx');
    } catch (err) {
      expect(err).toEqual(new Error('User.get(xxxxxx, undefined) failed: Error: Request failed with status code 404'));
    }
  });

  it('Should return all the fleshed out users', async () => {
    const spy = jest.spyOn(User, 'getRoles');
    spy.mockResolvedValue(['test-1', 'test-2']);
    const recieved = await User.getAll();
    const expected = [{
      ald: 'ALDBUS',
      dd: 'DDOPS',
      division: 'ADS-DO',
      email: 'testEmail01@lanl.gov',
      first_name: 'Test',
      group: 'ADS-MAS',
      name: 'Test Username01',
      rlm: {
        name: 'Test Username02',
        z_number: 'test02',
        group: 'ADS-MAS',
      },
      roles: ['test-1', 'test-2'],
      z_number: 'test01',
    }];

    expect(recieved).toEqual(expected);
  });

  it('Should add one role to a user', async () => {
    const recieved = await User.addRole(z_number, 'test-3');
    const expected = expect.arrayContaining(['test-3']);

    expect(recieved.roles).toEqual(expected);
  });

  it('Should add multiple roles to a user', async () => {
    const recieved = await User.addRole(z_number, ['test-4', 'test-5']);
    const expected = expect.arrayContaining(['test-4', 'test-5']);

    expect(recieved.roles).toEqual(expected);
  });

  it('Should return a list of users who have the specified role', async () => {
    // getEmployee is mocked, so these can be fake test Z#s.
    await User.addRole('test03', 'test-1');
    await User.addRole('test04', 'test-2');

    const received = await User.findByRole('test-1');
    expect(received.length).toEqual(2);
    expect(received[0]?.z_number).toEqual(z_number);
    expect(received[1].z_number).toEqual('test03');
  });

  it("Should overwrite a user's roles or create the user if they don't exist", async () => {
    await User.setRoles('test05', ['dev', 'test-7', 'test-8']); // user doesn't exist in the test env yet
    const recieved = await User.setRoles('test05', ['test-4', 'test-5']);
    const expected = expect.arrayContaining(['test-4', 'test-5']);

    expect(recieved.roles).toEqual(expected);
  });

  it('Should remove one role from a user', async () => {
    const recieved = await User.deleteRole(z_number, 'test-3');
    const expected = expect.arrayContaining(['test-3']);

    expect(recieved.roles).not.toEqual(expected);
  });

  it('Should remove mulitple roles from a user', async () => {
    const recieved = await User.deleteRole(z_number, ['test-4', 'test-5']);
    const expected = expect.arrayContaining(['test-4', 'test-5']);

    expect(recieved.roles).not.toEqual(expected);
  });

  it('Should find an employee by Z#', async () => {
    const received = await User.search(z_number);
    const expected = [{
      email: 'testEmail01@lanl.gov',
      firstname: 'Test',
      group: 'ADS-MAS',
      z_number: 'test01',
      lastname: 'Username01',
      name: 'Test Username01',
    }];

    expect(received).toEqual(expected);
  });

  it('Should find an employee by group', async () => {
    const received = await User.search('ADS-MAS');
    const expected = expect.arrayContaining([{
      email: 'testEmail01@lanl.gov',
      firstname: 'Test',
      group: 'ADS-MAS',
      z_number: 'test01',
      lastname: 'Username01',
      name: 'Test Username01',
    }]);

    expect(received).toEqual(expected);
  });

  it('Should find an employee by name', async () => {
    const received = await User.search('Test');
    const expected = expect.arrayContaining([{
      email: 'testEmail01@lanl.gov',
      firstname: 'Test',
      group: 'ADS-MAS',
      z_number: 'test01',
      lastname: 'Username01',
      name: 'Test Username01',
    }]);

    expect(received).toEqual(expected);
  });

  it('Should find an employee by 2 term Name', async () => {
    const received = await User.search('Test Username01');
    const expected = [{
      email: 'testEmail01@lanl.gov',
      firstname: 'Test',
      group: 'ADS-MAS',
      z_number: 'test01',
      lastname: 'Username01',
      name: 'Test Username01',
    }];

    expect(received).toEqual(expected);
  });

  it('Should find an employee by 3 term Name', async () => {
    const received = await User.search('Test Middle Username01');
    const expected = [{
      email: 'testEmail01@lanl.gov',
      firstname: 'Test',
      group: 'ADS-MAS',
      z_number: 'test01',
      lastname: 'Username01',
      name: 'Test Username01',
    }];

    expect(received).toEqual(expected);
  });

  it('Should throw an error if 4+ terms are supplied to search', async () => {
    try {
      await User.search('Test Middle Other Username01');
    } catch (err) {
      expect(err).toEqual(new Error(400));
    }
  });

});
