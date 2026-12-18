import { it, expect, afterAll, describe } from '@jest/globals';
import moment from 'moment';
import db from '../../../../config/database';
import config from '../../../../config/test.config';
import cloneDeep from 'clone-deep';
// import * as emails from '../exhibit_h.emails';
import User from '../../Core/Users/user.model';
import ExhibitH from '../exhibit_h.model';
import ExhibitHQC from '../../ExhibitH-QC/exhibit_hqc.model';
import sql from 'mssql';

const testDate = moment().format('L');
const testUser = {
  z_number: config.z_number,
  name: 'Test Name',
  group: 'Test-Group',
};
const currentYear = moment().year();

afterAll(async () => {
  sql.close();
  await ExhibitH.collection.drop();
  await ExhibitHQC.collection.drop();
  await User.collection.drop();
  await db.close(true);
});

describe('Exhibit H workflow', () => {
  const formData = {
    iesl: {
      activity: [{ activity_witness: 'test' }],
      document: [{
        cgd_doc_details: 'test',
        cgd_doc_rev: 'test'
      }],
      ml: 'Yes',
      method_2: 'Yes',
      method_3: 'Yes',
      subcon: 'test',
      subcon_title: 'test',
    },
    procurement_id: 'PR123',
    procurement_type: 'IESL',
    locked: true,
  };

  const expectedRecord = {
    id: `EXH-${currentYear}-1`,
    iesl: {
      activity: [{ activity_witness: 'test' }],
      document: [{
        cgd_doc_details: 'test',
        cgd_doc_rev: 'test'
      }],
      ml: 'Yes',
      method_2: 'Yes',
      method_3: 'Yes',
      subcon: 'test',
      subcon_title: 'test',
    },
    procurement_id: 'PR123',
    procurement_type: 'IESL',
    status: 'Approved',
    locked: true,
    tsme: {
      user: testUser,
      status: 'approved'
    },
  };

  it('Should create a record with form data, id, and tsme', async () => {
    const received = await ExhibitH.add(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Exbibit H workflow for save only tsme object has no nested "user:" key', async () => {
    const formData = {
      id: `EXH-${currentYear}-1`,
      iesl: {
        activity: [{ activity_witness: 'test' }],
        ml: 'No',
        method_b: 'Yes',
      },
      procurement_type: 'IESL',
      locked: false,
      tsme: testUser,
      status: 'Pending'
    };

    const expectedRecord = {
      iesl: {
        activity: [{ activity_witness: 'test' }],
        ml: 'No',
        method_b: 'Yes',
      },
      procurement_type: 'IESL',
      id: `EXH-${currentYear}-1`,
      status: 'Pending',
      locked: false,
      tsme: {
        user: testUser,
      },
    };
    const received = await ExhibitH.update(formData);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Exbibit H workflow non IESL and ml no', async () => {
    const formData = {
      iesl: {
        activity: [{ activity_witness: 'test' }],
        ml: 'No',
        method_b: 'Yes',
      },
      procurement_type: 'IESL',
      locked: true,
    };

    const expectedRecord = {
      iesl: {
        activity: [{ activity_witness: 'test' }],
        ml: 'No',
        method_b: 'Yes',
      },
      procurement_type: 'IESL',
      id: `EXH-${currentYear}-2`,
      status: 'Approved',
      locked: true,
      tsme: {
        user: testUser,
        status: 'approved'
      },
    };

    const received = await ExhibitH.add(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  it('Exbibit H workflow Supplier will work to SD330', async () => {
    const formData = {
      ExH_Part1: {
        proj_qa_qc: 'Yes',
        qd_14_comments: 'test',
      },
      locked: true,
      procurement_type: 'SD330',
      supplier_qa_qc: 'Yes',
    };

    const expectedRecord = {
      ExH_Part1: {
        proj_qa_qc: 'Yes',
        qd_14_comments: 'test',
      },
      locked: true,
      procurement_type: 'SD330',
      supplier_qa_qc: 'Yes',
      id: `EXH-${currentYear}-3`,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      },
    };

    const received = await ExhibitH.add(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });
  it('Exbibit H workflow Supplier will work to LANL QAP', async () => {
    const formData = {
      lanl: {
        eval_ded: 'No',
        proc_engin: 'Yes',
        lanl_qc_02d_comments: 'test',
        lanl_qc_17_comments: 'test',
        lanl_qc_22_comments: 'test',
        ship_storage: 'Yes',
        software: 'Yes',
        subcon_cgd: 'Yes',
        supplier_manu: 'LANL',
        type_b: 'Yes',
        qa_require: 'Yes'
      },
      locked: true,
      procurement_type: 'LANL',
      procurement_id: '111',
      supplier_options: {
        Physical: true,
        Software: true,
        Services: true
      }
    };
    const expectedRecord = {
      lanl: {
        eval_ded: 'No',
        proc_engin: 'Yes',
        lanl_qc_02d_comments: 'test',
        lanl_qc_17_comments: 'test',
        lanl_qc_22_comments: 'test',
        ship_storage: 'Yes',
        software: 'Yes',
        subcon_cgd: 'Yes',
        supplier_manu: 'LANL',
        type_b: 'Yes',
        qa_require: 'Yes'
      },
      procurement_type: 'LANL',
      procurement_id: '111',
      supplier_options: {
        Physical: true,
        Software: true,
        Services: true
      },
      id: `EXH-${currentYear}-4`,
      locked: true,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      },
    };
    const received = await ExhibitH.add(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });
  it('Should find a submitted record by ID', async () => {
    const expectedRecord = {
      lanl: {
        eval_ded: 'No',
        proc_engin: 'Yes',

        lanl_qc_02d_comments: 'test',
        lanl_qc_17_comments: 'test',
        lanl_qc_22_comments: 'test',
        ship_storage: 'Yes',
        software: 'Yes',
        subcon_cgd: 'Yes',
        supplier_manu: 'LANL',
        type_b: 'Yes',
        qa_require: 'Yes'
      },
      procurement_type: 'LANL',
      procurement_id: '111',
      supplier_options: {
        Physical: true,
        Software: true,
        Services: true
      },
      id: `EXH-${currentYear}-4`,
      locked: true,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      },
    };

    const received = await ExhibitH.get(`EXH-${currentYear}-4`);
    expect(received).toMatchObject(expectedRecord);
  });
  it('Should edit and update EXH record and submit again', async () => {

    const formData = {
      doe: {
        qa_require: 'test',
        doe_qc_02d_comments: 'test',
      },
      lanl: {},
      procurement_type: 'DOE',
      procurement_id: '111',
      supplier_options: {
        Physical: true,
        Software: true,
        Services: true
      },
      id: `EXH-${currentYear}-4`,
      locked: true,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      },
    };

    const expectedRecord = {
      doe: {
        qa_require: 'test',
        doe_qc_02d_comments: 'test',
      },
      lanl: {},
      procurement_type: 'DOE',
      procurement_id: '111',
      supplier_options: {
        Physical: true,
        Software: true,
        Services: true
      },
      id: `EXH-${currentYear}-4`,
      locked: true,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      },
    };
    const received = await ExhibitH.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });
  it('Should edit and update EXH record and get a revision history', async () => {

    const oldExh = {
      doe: {
        qa_require: 'test',
        doe_qc_02d_comments: 'test',
      },
      procurement_type: 'LANL',
      procurement_id: '111',
      supplier_options: {
        Physical: true,
        Software: true,
        Services: true
      },
      id: `EXH-${currentYear}-4`,
      locked: true,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      },
      __v: 0,
    };

    const newExh = cloneDeep(oldExh);

    newExh.doe.doe_qc_02d_comments = 'This has changed';
    const expectedRecord = {
      revision_history: [{
        date: testDate,
        fields: [{
          name: 'doe_qc_02d_comments',
          old_value: oldExh.doe.doe_qc_02d_comments,
          new_value: newExh.doe.doe_qc_02d_comments,
        },
        ],
        user: testUser,
      }],
      __v: 1,
    };
    const received = await ExhibitH.logChanges(oldExh, newExh, testUser);
    expect(received).toMatchObject(expectedRecord);
  });

  // Attachment handling commented out in case its needed later
  // it('Should add an attachment', async () => {

  //   const formData = {
  //     attachments: [{
  //       name: 'test.pdf',
  //       size: 10,
  //     }],
  //     doe: {
  //       qa_require: 'test',
  //       doe_qc_02d_comments: 'test',
  //     },
  //     locked: true,
  //     procurement_type: 'LANL',
  //     procurement_id: '111',
  //     supplier_options: {
  //       Physical: true,
  //       Software: true,
  //       Services: true
  //     },
  //   };
  //   const expectedRecord = {
  //     attachments: [{
  //       name: 'test.pdf'
  //     }],
  //     doe: {
  //       qa_require: 'test',
  //       doe_qc_02d_comments: 'test',
  //     },
  //     procurement_type: 'LANL',
  //     procurement_id: '111',
  //     supplier_options: {
  //       Physical: true,
  //       Software: true,
  //       Services: true
  //     },
  //     id: `EXH-${currentYear}-5`,
  //     locked: true,
  //     status: 'Approved',
  //     tsme: testUser,
  //   };

  //   const received = await ExhibitH.add(formData, testUser);
  //   expect(received).toMatchObject(expectedRecord);
  // });
  it('Should edit just the procurement ID and not increment the rev', async () => {

    const formData = {
      doe: {
        qa_require: 'test',
        doe_qc_02d_comments: 'test',
      },
      lanl: {},
      procurement_type: 'DOE',
      procurement_id: 'New ID',
      supplier_options: {
        Physical: true,
        Software: true,
        Services: true
      },
      id: `EXH-${currentYear}-4`,
      locked: true,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      },
      __v: 0,
    };

    const expectedRecord = {
      doe: {
        qa_require: 'test',
        doe_qc_02d_comments: 'test',
      },
      lanl: {},
      procurement_type: 'DOE',
      procurement_id: 'New ID',
      supplier_options: {
        Physical: true,
        Software: true,
        Services: true
      },
      id: `EXH-${currentYear}-4`,
      locked: true,
      status: 'Approved',
      tsme: {
        user: testUser,
        status: 'approved'
      },
      __v: 0,
    };

    const received = await ExhibitH.update(formData, testUser);
    expect(received).toMatchObject(expectedRecord);
  });
  // TODO: Do email tests, when an email function in written
  //       and a receipient requirement defined
});
