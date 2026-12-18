/* eslint-disable dot-notation */
import 'regenerator-runtime/runtime'; // fixes 'regeneratorRuntime is not defined' errors on transformed stuff #annoyed
import moment from 'moment';
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from '@jest/globals';

import db from '../../../config/database';
import Form2033 from '../Form2033/form2033.model';
import User from '../Core/Users/user.model';
import Reports from './reports.model';

import test_data_1 from './test_data/test_data_1';
import { employeeResult as testUsers } from '../Core/Users/test_data';

const testDate = moment();
const testUser = {
  z_number: testUsers.z_number,
  name: testUsers.name,
  group: testUsers.group,
};

const formData = {
  filters: [{ field: null }],
  fields: {
    'Software Grading Information': {
      all: true,
      id: true,
      status: true,
      __v: true,
      ltcc: true,
      software_type: true,
      srl: true,
      rfp: true,
      created: true,
      updated: true
    },
    'Software Identification/General Criteria/Additional Information': {
      all: true,
      description: true,
      software_name: true,
      version: true,
      software_state: true,
      general_criteria: true,
      es_software: true,
      sqa: true,
      software_designation: true,
    },
    'Detailed Software Information': {
      all: true,
      sd_use: true,
      sd_where: true,
      sd_org: true,
      building_tas: true,
      fod: true,
    },
    'ESM Chapter 21 Software': {
      esm_software_id: true,
      esm_management_level: true,
      esm_ssc_status: true
    },
    rejected: {
      all: true,
      rejected: true,
      rejected_by_role: true
    },
    admin: {
      all: true,
      legacy: true
    },
    signatures: {
      all: false,
      softwareowner$z_number: false,
      softwareowner$name: false,
      softwareowner$group: false,
      softwareowner$status: false,
      softwareowner$date: false,
      rlm$z_number: false,
      rlm$name: false,
      rlm$group: false,
      rlm$status: false,
      rlm$date: false,
      ulda$z_number: false,
      ulda$name: false,
      ulda$group: false,
      ulda$status: false,
      ulda$date: false,
      sme$z_number: false,
      sme$name: false,
      sme$group: false,
      sme$status: false,
      sme$date: false
    }
  },
  title: 'New Report',
};

// the id of the report to be used in mutliple tests
let reportID;

/**
 * root level hooks
 */
beforeAll(async () => {
  await User.create(testUser);
});

afterAll(async () => {
  await User.collection.drop();
  db.close(true);
});

it('Should save a report to a user document', async () => {
  const expected = {
    ...formData,
    id: expect.any(String),
  };

  const id = await User.saveReport(testUser.z_number, formData);
  const { reports } = await User.findOne({ z_number: testUser.z_number }).lean();

  expect(id.length).toEqual(21);
  expect(reports[0]).toMatchObject(expected);

  reportID = id;
});

it('Should save a report to a user document it creates if no user document is found', async () => {
  const z_number = '123456';
  const expected = {
    ...formData,
    id: expect.any(String),
  };

  await User.saveReport(z_number, formData);
  const { reports } = await User.findOne({ z_number }).lean();

  expect(reports[0]).toMatchObject(expected);
});

it('Should get a report when given a report ID', async () => {
  const { reports } = await User.findOne({ z_number: testUser.z_number }).lean();
  const expected = reports[0];

  const received = await User.getReport(reportID);

  expect(received).toEqual(expected);
});

it('Should return null for a non-found report', async () => {
  const received = await User.getReport('non-found');
  expect(received).toBeNull();
});

it('Should save an update to the report with new values', async () => {
  const data = {
    id: reportID,
    title: 'Test Title',
    fields: {
      'Software Grading Information': {
        all: true,
      },
    },
    filters: [],
  };
  const expected = {
    id: reportID,
    title: 'Test Title',
    fields: {
      'Software Grading Information': {
        all: true,
      },
    },
    filters: [],
  };

  const received = await User.updateReport(testUser.z_number, data);

  expect(received.reports[0]).toMatchObject(expected);
});

it('Should delete a report when given a z_number and report ID', async () => {
  const received = await User.deleteReport(testUser.z_number, reportID);
  expect(received.reports.length).toEqual(0);
});

describe('stripSoftware Grading Information() strips the metatdata.<x> to <x>', () => {
  it('Should strip Software Grading Information prefix from field names in the query', () => {
    const filters = [{ field: 'Software Grading Information.status', value: 'Completed' }];
    const expected = [
      { field: 'status', value: 'Completed' },
    ];

    const received = Reports.stripSoftwareGradingInformation(filters);

    expect(received).toEqual(expected);
  });

  it('Should preserve other filters in the list', () => {
    const filters = [
      { field: 'Software Identification/General Criteria/Additional Information.software_name', value: 'test' },
      { field: 'Software Grading Information.status', value: 'Completed' },
    ];
    const expected = [
      { field: 'Software Identification/General Criteria/Additional Information.software_name', value: 'test' },
      { field: 'status', value: 'Completed' },
    ];

    const received = Reports.stripSoftwareGradingInformation(filters);

    expect(received).toEqual(expected);
  });

  it('Should convert rejected filter to booleans', () => {
    const filters = [
      { field: 'rejected.rejected', value: 'No' },
    ];
    const expected = {
      $and: [
        { rejected: false },
        { status: { $ne: 'Deleted' } }
      ]
    };

    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });
});

describe('generateQuery() should generate expected queries for the different field types', () => {
  it('Should do it for text and radio filter', () => {
    const filters = [
      { field: 'Software Identification/General Criteria/Additional Information.software_name', value: 'test' }, // text/radio
    ];
    const expected = {
      $and: [
        { software_name: /test/i },
        { status: { $ne: 'Deleted' } }
      ]
    };

    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });

  it('Should do it for a number filter', () => {
    const filters = [
      { field: 'Software Grading Information.__v', value: 0 }, // number
    ];
    const expected = [{
      field: '__v', value: 0,
    }];

    const received = Reports.stripSoftwareGradingInformation(filters);

    expect(received).toEqual(expected);
  });

  it('Should do it for a checkbox filter', () => {
    const filters = [{
      field: 'Detailed Software Information.fod',
      value: {
        IF: true,
        STO: false,
        UI: true,
      },
    }];
    const expected = {
      $and: [{
        $or: [
          { 'not_ltcc.fod.IF': true },
          { 'not_ltcc.fod.UI': true },
        ]
      },
      { status: { $ne: 'Deleted' } }
      ]
    };

    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });

  it('Should ignore date filters for now', () => {
    const filters = [{ // custom date
      field: 'Software Grading Information.created',
      value: {
        range: 'Custom Date Range',
        end_date: '2025-01-01T00:00:00.000Z',
        start_date: '2025-02-28T00:00:00.000Z',
      },
    }];
    const expected = {
      $and: [
        {},
        { status: { $ne: 'Deleted' } }
      ]
    };

    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });

  it('Should put comma separated String tokens together with an $or operator', () => {
    const filters = [
      { field: 'Software Identification/General Criteria/Additional Information.software_name', value: 'token1, token2' }, // multi token text
    ];
    const expected = {
      $and: [{
        $or: [
          { software_name: /token1/i },
          { software_name: /token2/i },
        ]
      },
      { status: { $ne: 'Deleted' } }
      ]
    };

    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });

  it('should change strings with $ notation in to dot notation', () => {
    const filters = [
      { field: 'signatures.softwareowner$z_number', value: '000001' }, // nested $ notation
    ];
    const expected = { $and: [{ $or: [{ 'softwareowner.user.z_number': /000001/i }, { 'softwareowner.z_number': /000001/i }] }, { status: { $ne: 'Deleted' } }] };
    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });

  it('Should put more than one filter together with an $and operator', () => {
    const filters = [
      { field: 'Software Identification/General Criteria/Additional Information.software_name', value: 'test' }, // text
      { field: '__v', value: 0 }, // number
      { field: 'Software Identification/General Criteria/Additional Information.general_criteria', value: { nuclear_Facilities: true, nuclear_Facilities3: true } }, // checkboxes
    ];
    const expected = {
      $and: [
        { software_name: /test/i },
        { __v: '0' },
        {
          $or: [
            { 'general_criteria.nuclear_Facilities': true },
            { 'general_criteria.nuclear_Facilities3': true },
          ],
        },
        { status: { $ne: 'Deleted' } },
      ],
    };

    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });

  it('Should do it for the Software Owner field field', () => {
    const filters = [{
      field: 'signatures.softwareowner$z_number',
      value: '000001',
    }];
    const expected = {
      $and: [
        {
          $or: [
            { 'softwareowner.user.z_number': /000001/i },
            { 'softwareowner.z_number': /000001/i }
          ]
        },
        { status: { $ne: 'Deleted' } }]
    };

    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });

  it('Should do it for the RLM field', () => {
    const filters = [{
      field: 'signatures.rlm$z_number',
      value: '000001',
    }];
    const expected = {
      $and: [
        {
          $or: [
            { 'rlm.user.z_number': /000001/i },
            { 'rlm.z_number': /000001/i }
          ]
        },
        { status: { $ne: 'Deleted' } }]
    };

    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });

  it('Should do it for the ULDA field', () => {
    const filters = [{
      field: 'signatures.ulda$z_number',
      value: '000001',
    }];
    const expected = {
      $and: [
        {
          $or: [
            { 'ulda.user.z_number': /000001/i },
            { 'ulda.z_number': /000001/i }
          ]
        },
        { status: { $ne: 'Deleted' } }]
    };

    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });

  it('Should do it for the SME field', () => {
    const filters = [{
      field: 'signatures.sme$z_number',
      value: '000001',
    }];
    const expected = {
      $and: [
        {
          $or: [
            { 'sme.user.z_number': /000001/i },
            { 'sme.z_number': /000001/i }
          ]
        },
        { status: { $ne: 'Deleted' } }]
    };

    const received = Reports.generateQuery(filters);

    expect(received).toEqual(expected);
  });

});

describe('projectFields()', () => {
  // beforeAll(() => {
  //   // prefill the Directorate Cache or these tests time out
  //   // that's the whole point of the cache which is filled on the first
  //   // report run after a restart of the API and is fast every report after that.
  //   return Promise.all(config.users.map((user => Reports.getCachedOrg(user.z_number, user.group, 'Directorate'))));
  // });

  it('Should return records with top level properties under `Software Grading Information`', async () => {
    const records = [{
      id: 'Reports-2025-001',
    }];
    const fields = {
      'Software Grading Information': {
        id: true,
      },
    };
    const expected = [{
      'Software Grading Information': {
        id: 'Reports-2025-001',
      },
    }];

    const received = await Reports.projectFields(records, fields);

    expect(received).toEqual(expected);
  });

  // NOTE: this test will fail if Landon ever leaves the LANL
  it('Should return records with signature properties under `signatures`', async () => {
    const records = [{
      id: 'Reports-2025-001',
      rlm: {
        user: {
          z_number: '000002',
          name: 'Test Name',
          group: 'Test-2',
        },
        date: '',
        invalid_reason: '',
        status: 'unassigned',
        valid_2033: ''
      },
      sme: {
        user: {
          z_number: '000004',
          name: 'Test Name',
          group: 'Test-4',
        },
        date: '',
        invalid_reason: '',
        status: 'unassigned',
        valid_2033: ''
      },
      softwareowner: {
        user: {
          z_number: '000001',
          name: 'Test Name',
          group: 'Test-1',
        },
        date: '2025-10-08T20:45:49.980Z',
        status: 'assigned'
      },
      ulda: {
        user: {
          z_number: '000003',
          name: 'Test Name',
          group: 'Test-3',
        },
        status: 'unassigned',
        date: 'Oct 8, 2025 1:45 PM'
      }
    }];
    const fields = {
      'Software Grading Information': {
        id: true,
      },
      signatures: {
        softwareowner$z_number: true,
        softwareowner$group: true,
        rlm$z_number: true,
        rlm$group: true,
        ulda$z_number: true,
        ulda$group: true,
        sme$z_number: true,
        sme$group: true,
      },
    };
    const expected = [{
      'Software Grading Information': {
        id: 'Reports-2025-001',
      },
      signatures: {
        softwareowner$z_number: '000001',
        softwareowner$group: 'Test-1',
        rlm$z_number: '000002',
        rlm$group: 'Test-2',
        ulda$z_number: '000003',
        ulda$group: 'Test-3',
        sme$z_number: '000004',
        sme$group: 'Test-4',
      },
    }];

    const received = await Reports.projectFields(records, fields);

    expect(received).toEqual(expected);
  });

  it('Should return records with only the fields specified', async () => {
    const records = [{
      id: 'Reports-2025-001',
      status: 'Pending',
      not_ltcc: {
        sqa: 'P1040',
        sd_use: 'test'
      }
    }];
    const fields = {
      'Software Grading Information': {
        id: false,
        status: true,
      },
      'Detailed Software Information': {
        sqa: false,
        sd_use: true,
      },
    };
    const expected = [{
      'Software Grading Information': {
        status: 'Pending',
      },
      'Detailed Software Information': {
        sd_use: 'test'
      },
    }];

    const received = await Reports.projectFields(records, fields);

    expect(received).toEqual(expected);
  });

  it('Should return records without empty nested objects', async () => {
    const records = [{
      id: 'Reports-2025-001',
      status: 'DA Reviewing',
      not_ltcc: {
        sqa: 'P1040',
      },
    }];
    const fields = {
      'Software Grading Information': {
        id: true,
        status: true,
      },
      'Detailed Software Information': {
        sqa: true
      }
    };
    const expected = [{
      'Software Grading Information': {
        id: 'Reports-2025-001',
        status: 'DA Reviewing'
      },
      'Detailed Software Information': {
        sqa: 'P1040'
      }
    }];

    const received = await Reports.projectFields(records, fields);

    expect(received).toEqual(expected);
  });

  it('Should return the right fields with nested $ notation', async () => {
    const records = [{
      softwareowner: {
        user: {
          z_number: '000001',
          name: 'Test Name',
          group: 'Test Group',
        },
      },

    }];
    const fields = {
      signatures: {
        softwareowner$z_number: true,
        softwareowner$group: true,
        softwareowner$name: true,
      },
    };
    const expected = [{
      signatures: {
        softwareowner$z_number: '000001',
        softwareowner$group: 'Test Group',
        softwareowner$name: 'Test Name',
      },
    }];

    const received = await Reports.projectFields(records, fields);

    expect(received).toEqual(expected);
  });

  it('Should return records with blank values for fields in the projection even if fields not on the record', async () => {
    const records = [{
      id: 'Reports-2025-001',
      status: 'Pending',
      softwareowner: {
        user: {
          z_number: '000001',
          name: 'Test Name',
          group: 'Test-1',
        },
        status: 'approved',
        date: testDate,
      },
      rlm: { // Should pull this Z# for identifier
        z_number: '000002',
        name: 'Test Name',
        group: 'Test-2',
      },
      ulda: {
        user: { // Should pull this Z# for ReportsC
          z_number: '000003',
          name: 'Test Name',
          group: 'Test-3',
        },
        status: 'approved',
        date: testDate,
      },
    }];
    const fields = {
      'Software Grading Information': {
        id: true,
      },
      'Detailed Software Information': {
        sd_use: true
      },
      signatures: {
        softwareowner$z_number: true,
        softwareowner$group: true,
        rlm$z_number: true,
        rlm$group: true,
        ulda$z_number: true,
        ulda$group: true,
        sme$z_number: true,
        sme$group: true,
      },
    };
    const expected = [{
      'Software Grading Information': {
        id: 'Reports-2025-001',
      },
      'Detailed Software Information': {
        sd_use: ''
      },
      signatures: {
        softwareowner$z_number: '000001',
        softwareowner$group: 'Test-1',
        rlm$z_number: '000002',
        rlm$group: 'Test-2',
        ulda$z_number: '000003',
        ulda$group: 'Test-3',
        sme$z_number: '',
        sme$group: '',
      },
    }];

    const received = await Reports.projectFields(records, fields);

    expect(received).toEqual(expected);
  });
});

describe('report()', () => {
  it('Should not crash with an empty filter', async () => {
    const { record, formData: data } = test_data_1;
    const user = record.user;
    await Form2033.add(record, user);

    expect(() => Reports.run(data)).not.toThrow(Error);
  });

  it('Should return results with a TA-Building Filter', async () => {
    const formData = {
      filters: [{ field: 'Detailed Software Information.building_tas', value: [{ id: 2, status: 'Active', label: 'SITE-WIDE' }] }],
      fields: {
        'Software Grading Information': {
          all: false,
          id: true,
          status: true,
        },
        'Detailed Software Information': {
          building_tas: true,
        },
      },
      order: [
        'Software Grading Information.id',
        'Software Grading Information.status',
        'Detailed Software Information.ta_building'
      ],
      title: 'TA Building Test'
    };

    const received = await Reports.run(formData);

    expect(received.results.length).toEqual(1);
  });
});

// TODO: automated tests for runDateFilters() <-- need actual criteria
