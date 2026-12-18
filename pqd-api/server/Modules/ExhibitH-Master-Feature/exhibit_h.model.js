import mongoose from 'mongoose';
import moment from 'moment';
import { nanoid } from 'nanoid';
import { diff as objectDiff } from 'deep-diff';
import Path from 'path';
import EmailQueue from '../Core/Emails/email_queue';
import { tsmeApproved } from './exhibit_h.emails';
import ExhibitHQC from '../ExhibitH-QC/exhibit_hqc.model';
import config from '../../../config/config';
import db from '../../../config/database';
import Files from '../Core/Files/file.model';

let collection = 'exhibit-h';

// testing creates a table with a random number at the end
if (config.env === 'test') {
  collection = `${collection}-${nanoid()}`;
}

const ExhibitHSchema = mongoose.Schema({
  // Attachment handling commented out in case its needed later
  // attachments: [{
  //   _id: false,
  //   name: String,
  //   size: Number,
  // }],
  calibration: String,
  clauses: {},
  doe: {
    qa_require: String,
    doe_qc_02d_comments: String,
  },
  ExH_Part1: {
    as_built: String,
    calibration: String,
    cert_analy: String,
    cert_calib: String,
    cert_conf: String,
    cmtr: String,
    dist_oem: String,
    eng_draw: String,
    hlr: String,
    insturc_test: String,
    item_mark: String,
    item_proc: String,
    lanl_hold: String,
    manual_materials: String,
    nqa: String,
    oem: String,
    oem_spare: String,
    proj_qa_qc: String,
    qd_02_comments: String,
    qd_03_comments: String,
    qd_05_comments: String,
    qd_06_comments: String,
    qd_07_comments: String,
    qd_08_comments: String,
    qd_09_comments: String,
    qd_10_comments: String,
    qd_11_comments: String,
    qd_12_comments: String,
    qd_14_comments: String,
    qd_15_comments: String,
    qd_17_comments: String,
    qd_18_comments: String,
    qd_19_comments: String,
    pqd: String,
    req_qual: String,
    storage_req: String,
  },
  revision_history: [{
    _id: false,
    date: String,
    fields: {
      _id: false,
      type: [{
        name: String,
        old_value: mongoose.Mixed,
        new_value: mongoose.Mixed,
      }],
      default: undefined,
    },
    user: {
      z_number: String,
      name: String,
      group: String,
    },
  }],
  id: {
    type: String,
    unique: true,
  },
  iesl: {
    activity: [{ activity_witness: String }],
    document: [{
      cgd_doc_details: String,
      cgd_doc_rev: String
    }],
    ml: String,
    method_b: String,
    method_2: String,
    method_3: String,
    iqv: String,
    iqv_02: String,
    subcon: String,
    subcon_title: String,
  },
  locked: Boolean,
  lanl: {
    cgd_options: Object,
    eval_ded: String,
    proc_engin: String,
    proc_items: String,
    proc_software: String,
    lanl_qc_01d_comments: String,
    lanl_qc_02d_comments: String,
    lanl_qc_17_comments: String,
    lanl_qc_19_comments: String,
    lanl_qc_22_comments: String,
    ship_storage: String,
    software: String,
    subcon_cgd: String,
    supplier_facilities: String,
    supplier_manu: String,
    supplier_services: String,
    type_b: String,
    qa_require: String
  },
  masterExH: Boolean,
  masterExHId: String,
  masterExHQNR: {
    multiLevel: Boolean,
    owning_org_comments: String,
    pqd_type: Object,
    sow_comments: String,
    supplier: String,
    supplier_comments: String,
    task_order_release: String,
  },
  procurement_id: String,
  procurement_type: String,
  pqd_type: String,
  qd_09: Boolean,
  qd_09_acceptance: Boolean,
  release: Boolean,
  status: String,
  supplier_options: Object,
  supplier_qa_qc: String,
  task_order_releases: Array,
  tsme: {
    user: {
      z_number: String,
      name: String,
      group: String,
    },
    status: String,
    date: String
  },
}, {
  collection,
  timestamps: {
    createdAt: 'created',
    updatedAt: 'updated',
  },
});

ExhibitHSchema.statics = {

  async getNextId() {
    // This initial value is the first ID ever and will never be used again
    let nextId;

    // get the last record
    const lastExhibitH = await this.findOne({ id: { $not: /M/ } })
      .select('id')
      .sort({ created: -1 })
      .lean();

    // This function is called as many times
    // as necessary to get a unique ID

    if (lastExhibitH) {
      const currentYear = moment().format('YYYY');
      const lastYear = lastExhibitH.id.substring(4, 8);
      const lastId = parseInt(lastExhibitH.id.substring(9));

      // if we are at the start of a new year, start the numbers over
      if (currentYear !== lastYear) {
        nextId = `EXH-${currentYear}-1`;
      } else {
        let existingRecord = true;

        // always do this once, increment again if nextId is already in use
        for (let i = 1; existingRecord; i++) {
          // generate the new number, ie. 00123
          const newEXHNumber = `${lastId + i}`;

          // build the next EXH ID, ie. EXH-2023-00123
          nextId = `EXH-${currentYear}-${newEXHNumber}`;

          // verify the EXH id is not used already
          existingRecord = await this.findOne({ id: nextId });
        }
      }
    } else {
      // this is for testing and initial launch of the system
      const currentYear = moment().format('YYYY');
      nextId = `EXH-${currentYear}-1`;
    }

    return nextId;
  },

  async getNextMasterId_OR_ChildID(release, masterID) {
    // This initial value is the first ID ever and will never be used again
    let nextId;

    // get the last record
    const lastMasterExH = await this.findOne({ id: /M/ })
      .select('id')
      .sort({ createdAt: -1 })
      .lean();
    const currentYear = moment().format('YYYY');
    const lastId = parseInt(lastMasterExH?.id.substring(11));

    // if release is true, increment the TO release ID (child), ie. EXH-2025-1.1
    if (release) {
      // if we are at the start of a new year, start the numbers over
      let existingRecord = true;
      // always do this once, increment again if nextId is already in use
      for (let i = 1; existingRecord; i++) {
        // generate the new number, ie. 123

        // build the next EXH ID, ie. EXH-2023-123
        nextId = `${masterID.slice(2)}.${i}`;

        // verify the EXH id is not used already
        existingRecord = await this.findOne({ id: nextId });
      }
      // If either release and/or master id are false, increment the Master ID, ie. M-EXH-2025-1
    } else {
      if (lastMasterExH) {
        const lastYear = lastMasterExH.id.substring(6, 10);
        // if we are at the start of a new year, start the numbers over
        if (currentYear !== lastYear) {
          nextId = `M-EXH-${currentYear}-1`;
        } else {
          let existingRecord = true;
          // always do this once, increment again if nextId is already in use
          for (let i = 1; existingRecord; i++) {
            // generate the new number, ie. 123
            const newEXHNumber = `${lastId + i}`;

            // build the next EXH ID, ie. EXH-2023-123
            nextId = `M-EXH-${currentYear}-${newEXHNumber}`;

            // verify the EXH id is not used already
            existingRecord = await this.findOne({ id: nextId });
          }
        }
      } else {
        // this is for testing and initial launch of the system
        nextId = `M-EXH-${currentYear}-1`;
      }
    }

    return nextId;
  },

  /**
   * Adds qd_09 as true if qd_09 is present in the clauses
   * @param {Object} data The form data
   * @returns The newly created record
   */

  async clauseChecker(formData) {
    const QD_09 = await ExhibitHQC.findOne({ qc: 'QD-09' }).lean();
    if (formData.clauses[QD_09?.id]) {
      formData.qd_09 = true;
    }

    if (!formData.clauses[QD_09?.id]) {
      formData.qd_09 = false;
    }
  },

  /**
   * Creates a new record using the given form data
   * @param {Object} data The form data
   * @returns The newly created record
   */
  async add(formData, user) {
    // extract specific fields from the user who made the request
    let id;
    if (formData.masterExH) {
      id = await this.getNextMasterId_OR_ChildID();
    } else {
      id = await this.getNextId();
    }
    const emails = new EmailQueue();
    let data = {};
    if (formData.clauses) {
      await this.clauseChecker(formData);
    }

    if (!formData.locked) {
      data = {
        ...formData,
        id,
        status: 'Pending',
        tsme: {
          user,
          status: 'assigned'
        },
      };

    }
    if (formData.locked) {
      data = {
        ...formData,
        id,
        status: 'Approved',
        tsme: {
          user,
          status: 'approved',
          date: formData.updated
        }
      };
    }

    // create the entry
    await this.create(data);

    // get the newly created record without all the mongoose stuff
    const record = await this.get(id);
    const tsme = record.tsme;
    // Attachment handling commented out in case its needed later
    // if (files) {
    //   await Files.save(files, `${config.basePath}/${id}`);
    // }
    if (data.status === 'Approved') {
      await emails.push(tsme, tsmeApproved, { id });

      // Then send the email
      emails.sendAll();
    }

    return record;
  },

  /**
   * Gets a given record by ID
   * @param {String} id The id of a record
   * @returns The given entry
   */
  async get(id) {
    const record = await this.findOne({ id }).lean();
    return record;
  },

  /**
   * Gets a list of all the entries
   * @returns The given entry
   */
  async getAll(user, role) {
    // if a user and role are passed in find only those record
    // where the user is assigned to the given role
    const query = {};

    if (user && role) {
      if (role === 'tsme') {
        query[`${role}.z_number`] = user.z_number;
      } else {
        query[`${role}.user.z_number`] = user.z_number;
      }
    }

    // search for the records
    const exhibits = await this.find(query).lean();

    return exhibits;
  },

  /**
   * Master release creates a standalone ExH with the new inputs and does NOT update the master record
   * @param {Object} formData The entry form field data
   * @param {Object} user the user who submitted the update request
   * @returns The newly updated/created entry record
   */
  async releaseMasterExH(formData, masterExHId, user) {
    // We need to delete the mongo _id and the created time stamp for the new release
    delete formData._id;
    delete formData.created;
    const releases = formData.task_order_releases;
    const emails = new EmailQueue();
    const id = await this.getNextMasterId_OR_ChildID(formData.release, masterExHId);
    const currRelease = {
      id,
      procurement_id: formData.procurement_id,
      pqd_type: formData.pqd_type,
      user,
    };
    releases.push(currRelease);
    delete formData.task_order_releases;
    let data;

    // Save only condition for the release:
    if (!formData.locked) {
      data = {
        ...formData,
        id,
        masterExH: false,
        masterExHId,
        release: false,
        status: 'Pending',
        tsme: {
          user,
          status: 'assigned'
        },
      };
    }

    // Submit condition for the release
    if (formData.locked) {
      data = {
        ...formData,
        id,
        masterExH: false,
        masterExHId,
        release: false,
        status: 'Approved',
        tsme: {
          user,
          status: 'approved',
          date: formData.updated
        }
      };
    };

    // create the entry
    await this.create(data);
    await this.findOneAndUpdate({ id: masterExHId }, { task_order_releases: releases }, { new: true }).lean();
    // get the newly created record without all the mongoose stuff
    const record = await this.get(id);
    const tsme = record.tsme;
    // Attachment handling commented out in case its needed later
    // if (files) {
    //   await Files.save(files, `${config.basePath}/${id}`);
    // }
    if (data.status === 'Approved') {
      await emails.push(tsme, tsmeApproved, { id });

      // Then send the email
      emails.sendAll();
    }

    return record;
  },

  /**
   * Updates and existing record or creates a new one if it doesn't
   * exist using the information given
   * @param {Object} formData The entry form field data
   * @param {Object} user the user who submitted the update request
   * @returns The newly updated/created entry record
   */
  async update(formData, user) {
    let { editMode, id, tsme } = formData;
    const emails = new EmailQueue();
    // save the current record as is
    const currentRecord = await this.findOne({ id }).lean();
    if (formData.clauses) {
      await this.clauseChecker(formData);
    }

    // We only want this to ony run ONCE for a Task Order Release
    // So we are checking for both the release and masterExH booleans to bypass the regular update function
    if (formData.release && formData.masterExH) {
      return await this.releaseMasterExH(formData, id, user);
    }
    if (!tsme?.user) {
      tsme = {
        user: {
          ...tsme
        },
      };
    }
    const update = {
      ...formData,
      id,
      tsme: {
        ...tsme,
        date: moment().format('lll')
      }
    };
    if (formData.locked) {
      update.status = 'Approved';
      update.tsme.status = 'approved';
      // notify the tsme
      await emails.push(tsme, tsmeApproved, { id });
    }

    // update the record
    let savedRecord = await this.findOneAndUpdate({ id }, update, { new: true }).lean();

    // Log Changes (create revision) if in edit mode
    if (editMode || currentRecord.status === 'Rejected') {
      savedRecord = this.logChanges(currentRecord, savedRecord, user);
    }

    // Attachment handling commented out in case its needed later
    // if (files) {
    //   await Files.save(files, `${config.basePath}/${id}`);
    // }

    // then send the email
    emails.sendAll();
    return savedRecord;
  },

  /**
   * Compare the currently saved PQD and the newly Submitted PQD to log
   * any changes that have happened in the revision history.
   * @param {Object} oldNcr The previously stored ncr record
   * @param {Object} newNcr The current record after form process updates
   * @param {String} section The form that was submitted
   * @param {String} edit_comments Comments related to the edit in progress
   * @param {Object} requestUser The user that submitted the edit
   */
  async logChanges(oldExH, newExH, requestUser) {
    let exH = { ...newExH };
    const userFields = ['tsme'];

    // calculate differences in the current section for auditing
    const diff = objectDiff(oldExH, newExH);

    // assemble and filter fields we don't want tracked.
    const fields = [];
    const touchedFields = [];
    const noRevList = [
      'procurement_id',
      'tsme',
      'updated'
    ];
    const whiteList = [
      'procurement_id',
      'clauses',
      'doe_qc_02d_comments',
      'lanl_qc_02d_comments',
      'lanl_qc_17_comments',
      'lanl_qc_19_comments',
      'lanl_qc_22_comments',
      'procurement_id',
      'qd_02_comments',
      'qd_03_comments',
      'qd_05_comments',
      'qd_06_comments',
      'qd_07_comments',
      'qd_08_comments',
      'qd_09_comments',
      'qd_10_comments',
      'qd_11_comments',
      'qd_12_comments',
      'qd_14_comments',
      'qd_15_comments',
      'qd_17_comments',
      'qd_18_comments',
      'qd_19_comments',
      'tsme',
      'updated',
    ];
    let noRev;
    let versionIncremented = false;

    // Clause id/QC number map for Clause Diffs
    const clauseTitles = {};
    (await ExhibitHQC.find()).forEach((c) => (clauseTitles[c.id] = c.qc));

    if (diff) {
      diff.forEach((field) => {

        // we only care about documenting edited fields
        const proc_type = ['iesl', 'doe', 'lanl', 'ExH_Part1'];
        const fieldName = proc_type.includes(field.path[0]) ? field.path[1] : field.path[0];
        let { lhs: old_value, rhs: new_value } = field;

        // filter the fields against a black list for inclusion
        // in the revision history record.
        if (whiteList.includes(fieldName) &&
          !touchedFields.includes(fieldName)
        ) {
          // add to touched fields so we never hit the same field twice, ie. attachments
          touchedFields.push(fieldName);

          // If the field is a user field, we only want to capture if it changes from
          // one person to another, not from empty assigned, so check if there is an old value
          if (userFields.includes(fieldName)) {
            // get the field out of each pqd
            let oldUser = oldExH[fieldName];
            let newUser = newExH[fieldName];

            // if there is no value for an old user, a signature may have been
            // added later.  So undefined -> {} is hardly a change worth capturing
            // and it's causing 500 errors if left unchecked
            if (oldUser) {
              // if there is user entry, travel into it.
              if (oldUser.user) {
                oldUser = oldUser.user;
                newUser = newUser.user;
              }

              old_value = oldUser.z_number ? `${oldUser.name} (${oldUser.z_number}, ${oldUser.group})` : null;
              new_value = newUser.z_number ? `${newUser.name} (${newUser.z_number}, ${newUser.group})` : null;
              fields.push({ name: fieldName, old_value, new_value });
            }

            // handle criteria
          } else if (fieldName === 'clauses') {
            // criteria to list of titles
            old_value = oldExH.clauses ? Object.keys(oldExH.clauses).map((id) => clauseTitles[id]) : null;
            new_value = oldExH.clauses ? Object.keys(newExH.clauses).map((id) => clauseTitles[id]) : null;
            fields.push({ name: fieldName, old_value, new_value });

          } else if (fieldName === 'updated') {
            old_value = moment(oldExH.updated).format('LLL');
            new_value = moment(newExH.updated).format('LLL');
            fields.push({ name: fieldName, old_value, new_value });
          } else {
            fields.push({ name: fieldName, old_value, new_value });
          }

          //  if fields.name only contains noRevList then no version incrementation (!noRev)
          noRev = fields.every((field) => noRevList.includes(field.name));
          if (!noRev) {
          // if any field has been edited, increment the revision number,
          // but do so only once per submit.
            if (!versionIncremented) {
              exH.__v += 1;
              versionIncremented = true;
            }
          }
        }
      });
    }
    //  if fields.name only contains noRevList then no version incrementation (!noRev)
    if (!noRev) {
    // if fields were updated, record them
      if (fields.length > 0) {
      // build up the new revision
        const revision = {
          date: moment(newExH.updated).format('L'),
          fields,
          user: {
            z_number: requestUser.z_number,
            name: requestUser.name,
            group: requestUser.group,
          },
        };

        // if this is the first revision, the revision_history needs
        // to be initialized
        if (Array.isArray(exH.revision_history)) {
          exH.revision_history.push(revision);
        } else {
          exH.revision_history = [revision];
        }

        // commit the changes
        exH = await this.findOneAndUpdate({ id: oldExH.id }, exH, { new: true }).lean();
      }
    }
    return exH;
  },

  /**
   * Deletes a file on the system and removes the attachment metaData
   * @param {String} id The internal id of the record to remove an attachment from
   * @param {String} name The name of the file to remove
   */
  async removeAttachment(id, name) {
    const filePath = Path.join(config.basePath, String(id), name);
    const record = await this.findOne({ id });
    const attachments = record.attachments.filter((att) => att.name !== name);

    // delete the file
    await Files.deleteFile(filePath);

    // update the metaData
    const entry = await this.findOneAndUpdate(
      { id },
      { attachments },
      { new: true }
    ).lean();

    return entry;
  },

}; // end ExhibitHSchema.statics

// if activating --master-exhibit-h feature flag, change this to 'ExhihbitH'
const ExhibitH = db.model('ExhibitH-Master', ExhibitHSchema);

export default ExhibitH;
