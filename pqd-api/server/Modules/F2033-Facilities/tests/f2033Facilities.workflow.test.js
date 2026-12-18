import { it, expect, afterAll, describe } from '@jest/globals';
import db from '../../../../config/database';
import config from '../../../../config/test.config';
import F2033Facilities from '../F2033_Facilities.model';
import moment from 'moment';

const testDate = moment().format('L');
const testUser = {
  z_number: config.z_number,
  name: 'Test Name',
  group: 'Test-Group',
};

afterAll(async () => {
  await F2033Facilities.collection.drop();
  await db.close(true);
});

describe('F2033 Facilities Workflow', () => {
  it('Should add a facility succesfully and return an id of 1', async () => {
    const formData = {
      label: 'Test Facility',
      status: 'Active',
      locked: true
    };

    const expectedRecord = {
      id: 1,
      label: 'Test Facility',
      locked: true,
      status: 'Active',
    };

    const received = await F2033Facilities.add(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Should update the facility id: 1 to inactive', async () => {
    const formData = {
      id: 1,
      status: 'Inactive',
    };

    const expectedRecord = {
      id: 1,
      label: 'Test Facility',
      locked: true,
      status: 'Inactive'
    };

    const received = await F2033Facilities.update(formData, testUser);

    expect(received).toMatchObject(expectedRecord);
  });
});
