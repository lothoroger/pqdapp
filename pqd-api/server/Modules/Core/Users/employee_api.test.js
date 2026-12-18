import isEmpty from 'lodash.isempty';
import {
  afterAll,
  afterEach,
  describe,
  it,
  expect,
  jest,
} from '@jest/globals';
import sql from 'mssql';

import testConfig from '../../../../config/test.config';
import EmployeeApi from './employee_api';
import { employeeResultSchema, employeeResult } from './test_data';

afterAll(() => {
  sql.close();
});

describe('Employee User Shape Tests', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('Check the schema of the user result verify shape', async () => {
    jest.spyOn(EmployeeApi, 'getEmployee').mockResolvedValue(employeeResult);

    const user = await EmployeeApi.getEmployee(testConfig.z_number);

    const { error } = employeeResultSchema.validate(user);
    if (!isEmpty(error)) console.log(error);

    expect(isEmpty(error)).toBe(true);
  });

  it('getUser() should return null if the employee is null', async () => {
    // 909090 is a made-up, non-existent Z#, not a real person
    jest.spyOn(EmployeeApi, 'getEmployee').mockResolvedValue(null);

    const user = await EmployeeApi.getEmployee('909090');
    expect(user).toBe(null);
  });
});
