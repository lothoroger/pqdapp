import mongoose from 'mongoose';
import moment from 'moment';
import { nanoid } from 'nanoid';

import config from '../../../config/config';
import db from '../../../config/database';
import { diff as objectDiff } from 'deep-diff';
import EmailQueue from '../Core/Emails/email_queue';
import {
  rlmActionRequired,
  SOandRLMCompleted,
  retiredCompleted,
  smeAllNotification,
  softwareOwnerActionRequired,
  softwareOwnerCompletedLTCC,
  softwareOwnerRejectedByRLM,
  softwareOwnerRejectedBySME,
  softwareOwnerRejectedByULDA,
  softwareOwnerSubmitted,
  uldaActionRequired,
} from './form2033.emails';
import User from '../Core/Users/user.model';

let collection = 'form2033';

// testing creates a table with a random number at the end.
if (config.env === 'test') {
  collection = `${collection}-${nanoid()}`;
}

const Form2033Schema = mongoose.Schema(
  {
    description: String,
    esm_software_id: String,
    esm_management_level: String,
    esm_ssc_status: String,
    es_software: Object,
    general_criteria: Object,
    general_criteria_comments: String,
    id: {
      type: String,
      unique: true,
    },
    isULDA: Boolean,
    isCompleted: Boolean,
    isRev: Boolean,
    locked: Boolean,
    ltcc: Boolean,
    not_ltcc: {
      building_tas: Array,
      fod: Object,
      sd_use: String,
      sd_where: String,
      sd_org: String,
      sqa: String,
      software_designation: String,
      software_criteria: Object,
      software_criteria_comments: String,
      software_risk: Object,
      srl_comments: String,
      esm_software_id: String,
      esm_management_level: String,
      esm_ssc_status: String,
    },
    previousRecord: Object,
    reassignedSME: Boolean,
    rejected: Boolean,
    rejected_by: String,
    rejection_reason: String,
    revertRecord: Boolean,
    rfp: String,
    rlm: {
      date: String,
      invalid_reason: String,
      status: String,
      user: {
        z_number: String,
        name: String,
        group: String,
      },
      valid_2033: String,
    },
    revision_history: [
      {
        _id: false,
        date: String,
        revNum: Number,
        fields: {
          _id: false,
          type: [
            {
              name: String,
              old_value: mongoose.Mixed,
              new_value: mongoose.Mixed,
            },
          ],
          default: undefined,
        },
        user: {
          z_number: String,
          name: String,
          group: String,
        },
      },
    ],
    save_only_rev: Boolean,
    sme: {
      date: String,
      invalid_reason: String,
      status: String,
      user: {
        z_number: String,
        name: String,
        group: String,
      },
      valid_2033: String,
    },
    software_name: String,
    software_state: String,
    software_type: String,
    srl: String,
    softwareowner: {
      date: String,
      status: String,
      user: {
        z_number: String,
        name: String,
        group: String,
      },
    },
    software_risk_type: String,
    sofware_risk_comments: String,
    legacy: String,
    deleted: String,
    status: String,
    ulda: {
      date: String,
      invalid_reason: String,
      status: String,
      user: {
        z_number: String,
        name: String,
        group: String,
      },
      valid_2033: String,
    },
    ulda_type: String,
    user: {
      z_number: String,
      name: String,
      group: String,
    },
    version: String,
  },
  {
    collection,
    timestamps: {
      createdAt: 'created',
      updatedAt: 'updated',
    },
  }
);

Form2033Schema.statics = {
  /**
   * TODO: THIS is the PQD get next ID function, Form2033 will probably be similar
   */
  async getNextId() {
    // This initial value is the first ID ever and will never be used again
    let nextId;

    // get the last record
    const lastForm2033 = await this.findOne({ id: { $exists: true } })
      .select('id')
      .sort({ created: -1 })
      .lean();

    // TODO: make this a function and call it as many times
    // as necessary to get a unique ID

    if (lastForm2033) {
      const currentYear = moment().format('YYYY');
      const lastYear = lastForm2033.id.substring(6, 10);
      const lastId = parseInt(lastForm2033.id.substring(11));

      // if we are at the start of a new year, start the numbers over
      if (currentYear !== lastYear) {
        nextId = `F2033-${currentYear}-1`;
      } else {
        let existingRecord = true;
        // always do this once, increment again if nextId is already in use
        for (let i = 1; existingRecord; i++) {
          // generate the new number, ie. 00123
          const newForm2033Number = `${lastId + i}`;

          // build the next Form 2033 ID, ie. F2033-2023-00123
          nextId = `F2033-${currentYear}-${newForm2033Number}`;

          // verify the Form 2033 id is not used already
          existingRecord = await this.findOne({ id: nextId });
        }
      }
    } else {
      // this is for testing and initial launch of the system
      const currentYear = moment().format('YYYY');
      nextId = `F2033-${currentYear}-1`;
    }

    return nextId;
  },

  /**
   * Creates a new record using the given form data
   * @param {Object} data The form data
   * @returns The newly created record
   */

  // Step 0: assign Software Owner and RLM for either LTCC or Non-LTCC
  async add(formData, user) {
    // extract specific fields from the user who made the request
    const id = await this.getNextId();
    // Form the record
    const emails = new EmailQueue();
    const { name, group, z_number } = user;
    const { softwareowner } = formData;
    const update = {
      ...formData,
      id,
      status: 'Pending',
      user: { name, group, z_number },
    };
    if (formData.locked) {
      update.softwareowner.status = 'assigned';
      update.status = 'SO Reviewing';
      await emails.push(softwareowner, softwareOwnerActionRequired, { id, software_name: formData.software_name });
      emails.sendAll();
    }

    await this.create(update);
    // get the newly created record without all the mongoose stuff
    const record = await this.get(id);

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
    const form2033s = await this.find(query).lean();

    return form2033s;
  },

  async revertChanges(formData, user) {
    const { id } = formData;
    // revert the record to the previous saved record
    const update = { ...formData.previousRecord };
    update.revertRecord = false;
    const savedRecord = await this.findOneAndUpdate({ id }, update, {
      new: true,
    }).lean();
    return savedRecord;
  },

  /**
   * Updates and existing record or creates a new one if it doesn't
   * exist using the information given
   * @param {Object} formData The entry form field data
   * @param {Object} user the user who submitted the update request
   * @returns The newly updated/created entry record
   */
  async update(formData, user) {
    const { id, softwareowner, rlm, sme, ulda } = formData;
    const update = {
      ...formData,
      id,
    };
    const emails = new EmailQueue();
    const currentRecord = await this.findOne({ id }).lean();

    // Delete process: Should return 'Deleted' in all cases and bypass the approval or ltcc processes etc.
    if (formData.deleted === 'Yes') {
      update.status = 'Deleted';
      // update the record
      const savedRecord = await this.findOneAndUpdate({ id }, update, {
        new: true,
      }).lean();
      return savedRecord;
    }

    if (formData.revertRecord) {
      return await this.revertChanges(formData, user);
    }

    // If the record has been completed once or if save only or RFP Reviewing status
    // Then save previous record as the currentRecord
    if (
      objectDiff(currentRecord, formData) &&
      (currentRecord.status === 'Completed' || currentRecord.status === 'RFP Reviewing')
    ) {
      update.previousRecord = currentRecord;
      // If there is a rev detected and a save only and differences
      // Then set save_only_rev to true
      if (formData.isRev && !formData.locked) {
        update.save_only_rev = true;
      }
    }

    // If the currentRecord & formData software owner names are different
    // Then overwrite the software owner via the formData software owner z number
    if (
      softwareowner?.user.name !== currentRecord.softwareowner?.user.name &&
      softwareowner?.user.z_number
    ) {
      softwareowner.user = await User.get(softwareowner.user.z_number);
    }

    // If the currentRecord & formData rlm names are different
    // Then overwrite the rlm via the formData rlm z number
    if (
      rlm?.user.name !== currentRecord?.rlm?.user?.name &&
      rlm?.user.z_number
    ) {
      rlm.user = await User.get(rlm?.user.z_number);
    }

    // If the currentRecord & formData ulda names are different
    // Then overwrite the ulda via the formData ulda z number
    if (
      ulda?.user?.name !== currentRecord.ulda?.user?.name &&
      ulda?.user?.z_number
    ) {
      ulda.user = await User.get(ulda.user.z_number);
    }

    // If the currentRecord & formData sme names are different
    // Then overwrite the sme via the formData sme z number
    if (
      sme?.user.name !== currentRecord.sme?.user?.name &&
      sme?.user.z_number
    ) {
      sme.user = await User.get(sme?.user.z_number);
    }
    function userChangeDetector(signatureUser) {
      // Check if any generic user changed in the signature blocks
      return (
        formData?.[signatureUser]?.user?.z_number !==
        currentRecord?.[signatureUser]?.user?.z_number
      );
    }

    // If currentRecord is 'Completed' and no rev is detected and isCompleted is true and the form is locked
    // Then preverse the approvals and log non-rev changes
    if (
      currentRecord.status === 'Completed' &&
      !formData.isRev &&
      formData.isCompleted &&
      formData.locked &&
      !formData.save_only_rev &&
      !formData.rejected
    ) {
      const userList = ['softwareowner', 'rlm', 'ulda', 'sme'];
      // if isRev is false, now we must check if any of the users changed during a meta change
      // if userChangeDetector is false for all users then return all approvals no user changed record is completed
      if (userList.every((approver) => !userChangeDetector(approver))) {
        update.softwareowner = {
          ...softwareowner,
          status: 'approved',
        };
        update.rlm = {
          ...rlm,
          status: 'approved',
          valid_2033: 'Yes',
        };
        update.ulda = {
          ...ulda,
          status: 'approved',
          valid_2033: 'Yes',
        };
        update.sme = {
          ...sme,
          status: 'approved',
          valid_2033: 'Yes',
        };
        update.status = 'Completed';
        const savedRecord = this.logChangesAndUpdate(
          update.previousRecord,
          update,
          user
        );
        return savedRecord;

        // Else if a user did change then we must now check every single user and update their status accordingly
      } else {
        userList.forEach((approver) => {
          if (userChangeDetector(approver)) {
            formData[approver] = {
              ...formData[approver],
              status: 'assigned',
              valid_2033: '',
            };
          } else {
            formData[approver] = {
              ...formData[approver],
              status: 'approved',
              valid_2033: 'Yes',
            };
            update[approver] = {
              ...formData[approver],
              status: 'approved',
              valid_2033: 'Yes',
            };
          }
        });
      }
    }
    // A completed Retired form whose approvers changed gets the retirement notice
    if (
      formData.locked &&
      ['Retired', 'Retired - Superseded'].includes(formData.software_state) &&
      formData.status === 'Completed'
    ) {
      update.isCompleted = true;
      update.save_only_rev = false;
      await emails.push(rlm, retiredCompleted, formData);
      await emails.push(softwareowner, retiredCompleted, formData);
      await emails.push('sme', retiredCompleted, formData);
      if (ulda?.user?.name && formData.isULDA) {
        await emails.push(ulda, retiredCompleted, formData);
      }
    }

    // Approval process in reverse order starting at Step 3 and going to step 0
    // Outer if statment for all non-ltcc & non-legacy approvals
    if (!formData.ltcc && formData.legacy !== 'Yes' && formData.rfp !== 'Yes') {

      // Step 3: if the form is locked and the RLM and SME have approved and status is currenly 'SME Reviewing'
      // then record is marked completed. Notify Software Owner of completion

      if (
        formData.locked &&
        formData.status === 'SME Reviewing' &&
        formData.sme.valid_2033 === 'Yes' &&
        (formData.ulda?.valid_2033 === 'Yes' ||
          formData.rlm?.valid_2033 === 'Yes') &&
        formData.softwareowner?.status === 'approved'
      ) {
        update.status = 'Completed';
        update.sme.status = 'approved';
        update.rejected = false;
        update.isCompleted = true;
        update.save_only_rev = false;
        // Retired software gets the retirement notice instead of the standard completion email
        if (formData.software_state === 'Retired' || formData.software_state === 'Retired - Superseded') {
          await emails.push(rlm, retiredCompleted, formData);
          await emails.push(softwareowner, retiredCompleted, formData);
          await emails.push('sme', retiredCompleted, formData);
          if (ulda?.user?.name && formData?.isULDA) {
            await emails.push(ulda, retiredCompleted, formData);
          }
        } else {
          await emails.push(rlm, SOandRLMCompleted, formData);
          await emails.push(softwareowner, SOandRLMCompleted, formData);
          await emails.push('sme', SOandRLMCompleted, formData);
          
        }
        // Step 2a: if the form is locked and status is 'RLM Reviewing'
        // then mark record as 'SME Reviewing' and RLM status approved. Notify SME.
      } else if (
        formData.locked &&
        !formData.isULDA &&
        formData?.rlm.valid_2033 === 'Yes' &&
        formData.softwareowner.status === 'approved'
      ) {
        update.status = 'SME Reviewing';
        update.sme.status = 'assigned';
        update.rlm.status = 'approved';

        // Send SME emails for RLM, ULDA = false
        if (formData.sme.valid_2033 !== 'No') {
          await emails.push('sme', smeAllNotification, formData);
        }
        // // Step 2b: if the form is locked and status is 'ULDA Reviewing'
        // then mark record as 'SME Reviewing' and ULDA status approved. Notify SME.
      } else if (
        formData.ulda?.valid_2033 === 'Yes' &&
        formData.locked &&
        formData.isULDA &&
        formData.rlm?.valid_2033 === 'Yes' &&
        formData.softwareowner?.status === 'approved'
      ) {
        update.status = 'SME Reviewing';
        update.sme.status = 'assigned';
        update.ulda.status = 'approved';

        // Send SME emails for ULDA = true
        if (formData.sme.valid_2033 !== 'No') {
          await emails.push('sme', smeAllNotification, formData);
        }
        // Step 1.5: if the form is locked and RLM approved and not 'CC' Software Type
        // then mark record as 'ULDA Reviewing' and RLM status as approved.
        // Notify ULDA
      } else if (
        formData.locked &&
        formData?.rlm.valid_2033 === 'Yes' &&
        formData.isULDA &&
        formData.softwareowner?.status === 'approved' &&
        update.status !== 'SME Reviewing'
      ) {
        update.status = 'DA Reviewing';
        update.ulda.status = 'assigned';
        update.rlm.status = 'approved';
        if (formData?.ulda.valid_2033 !== 'No') {
          await emails.push(ulda, uldaActionRequired, formData);
        }
        // Step 1: if the form is locked and status is null
        // then mark record as 'RLM Reviewing' and Software Owner status as approved
        // Notify rlm and software
      } else if (
        formData.locked &&
        formData.softwareowner.status === 'approved' &&
        update.status !== 'SME Reviewing' &&
        update.status !== 'DA Reviewing' &&
        formData?.rlm.valid_2033 !== 'No'
      ) {
        update.status = 'RLM Reviewing';
        update.rlm.status = 'assigned';
        await emails.push(rlm, rlmActionRequired, formData);
        if (formData.status !== 'Completed') {
          await emails.push(softwareowner, softwareOwnerSubmitted, { id });
        }
        // Step 0: If the form is not locked and nothing else is true
        // then status is Pending
      } else {
        update.status = 'Pending';
        if (formData.locked && formData.rlm.valid_2033 !== 'No') {
          update.softwareowner.status = 'assigned';
          update.status = 'SO Reviewing';
          await emails.push(softwareowner, softwareOwnerActionRequired, { id, software_name: formData.software_name });
        }
      }
    }

    // If legacy is 'Yes' or ltcc is true and the form is locked
    // Then status 'Completed'
    // Else status 'Pending'
    if (formData.ltcc || formData.legacy === 'Yes' || formData.rfp === 'Yes') {
      if (formData.locked && formData.softwareowner.status === 'approved') {
        update.status = 'Completed';
        update.isCompleted = true;
        if (formData.legacy !== 'Yes' && formData.ltcc) {
          await emails.push(softwareowner.user, softwareOwnerCompletedLTCC, formData);
          await emails.push('sme', softwareOwnerCompletedLTCC, formData);
        }
        if (formData.rfp === 'Yes') {
          update.status = 'RFP Reviewing';
          update.rlm = {
            date: '',
            invalid_reason: '',
            status: 'unassigned',
            user: {
              z_number: '',
              name: '',
              group: '',
            },
            valid_2033: ''
          };
          update.ulda = {
            date: '',
            invalid_reason: '',
            status: 'unassigned',
            user: {
              z_number: '',
              name: '',
              group: '',
            },
            valid_2033: ''
          };
          update.sme = {
            date: '',
            invalid_reason: '',
            status: 'unassigned',
            user: {
              z_number: '',
              name: '',
              group: '',
            },
            valid_2033: ''
          };
          if (formData.rfp === 'Yes' && !formData.ltcc) {
            await emails.push(softwareowner, SOandRLMCompleted, formData);
            await emails.push('sme', SOandRLMCompleted, formData);
          }
          if (formData.rfp !== 'Yes') {
            await emails.push(rlm, SOandRLMCompleted, formData);
          }
        }
      } else {
        update.status = 'Pending';
        if (formData.locked && formData.rlm.valid_2033 !== 'No') {
          update.softwareowner.status = 'assigned';
          update.status = 'SO Reviewing';
          await emails.push(softwareowner, softwareOwnerActionRequired, { id, software_name: formData.software_name });
        }
      }
    }

    // If the form is locked and
    // rlm answered 'No' OR ULDA answered 'No' OR SME answered 'No'
    // Then rejected is true and update status to 'Pending'
    if (
      formData.locked &&
      (formData.rlm?.valid_2033 === 'No' ||
        formData.sme?.valid_2033 === 'No' ||
        formData.ulda?.valid_2033 === 'No')
    ) {
      update.status = 'Pending';
      update.softwareowner.status = 'unassigned';
      update.rejected = true;

      if (formData.rlm.valid_2033 === 'No') {
        update.rlm.status = 'approved';
        await emails.push(softwareowner, softwareOwnerRejectedByRLM, formData);
      }
      if (formData.ulda.valid_2033 === 'No') {
        update.ulda.status = 'approved';
        await emails.push(softwareowner, softwareOwnerRejectedByULDA, formData);
      }
      if (formData.sme.valid_2033 === 'No') {
        update.sme.status = 'approved';
        await emails.push(softwareowner, softwareOwnerRejectedBySME, formData);
      }
    }

    // then send the email
    emails.sendAll();

    // update the record
    let savedRecord;
    if (
      update.status === 'Completed' &&
      update.locked &&
      currentRecord.isCompleted
    ) {
      savedRecord = this.logChangesAndUpdate(
        update.previousRecord,
        update,
        user
      );
    } else {
      savedRecord = await this.findOneAndUpdate({ id }, update, {
        new: true,
      }).lean();
    }
    return savedRecord;
  },

  /**
   * Compare the currently saved PQD and the newly Submitted PQD to log
   * any changes that have happened in the revision history.
   * @param {Object} oldForm2033 The previously stored ncr record
   * @param {Object} newForm2033 The current record after form process updates
   * @param {String} section The form that was submitted
   * @param {String} edit_comments Comments related to the edit in progress
   * @param {Object} requestUser The user that submitted the edit
   */
  async logChangesAndUpdate(oldForm2033, newForm2033, requestUser) {
    let form2033 = { ...newForm2033 };
    const userFields = ['softwareowner', 'rlm', 'ulda', 'sme'];

    // calculate differences in the current section for auditing
    const diff = objectDiff(oldForm2033, newForm2033);

    // assemble and filter fields we don't want tracked.
    const fields = [];
    const touchedFields = [];
    const whiteList = [
      'building_tas',
      'esm_software_id',
      'esm_management_level',
      'esm_ssc_status',
      'fod',
      'rfp',
      'software_designation',
      'software_name',
      'software_type',
      'sqa',
      'srl',
    ];
    const blackList = [
      'created',
      'editMode',
      '_id',
      'isRev',
      'isULDA',
      'legacy',
      'locked',
      'ltcc',
      'legacyCompleted',
      'previousRecord',
      'p1040',
      'revertRecord',
      'rejected',
      'rejected_by',
      'rejection_reason',
      'revision_history',
      'reassignedSME',
      'save_only_rev',
      'sd_use',
      'status',
      'updated',
      'user',
      '__v',
    ];
    let newRev;
    let versionIncremented = false;

    if (diff) {
      diff.forEach((field) => {
        // we only care about documenting edited fields
        const fieldName =
          field.path?.[0] === 'not_ltcc' ? field.path[1] : field.path?.[0];
        let { lhs: old_value, rhs: new_value } = field;

        // filter the fields against a black list for inclusion
        // in the revision history record.
        if (
          !touchedFields.includes(fieldName) &&
          !blackList.includes(fieldName)
        ) {
          // add to touched fields so we never hit the same field twice, ie. attachments
          touchedFields.push(fieldName);

          // If the field is a user field, we only want to capture if it changes from
          // one person to another, not from empty assigned, so check if there is an old value
          if (userFields.includes(fieldName)) {
            // get the field out of each pqd
            let oldUser = oldForm2033[fieldName];
            let newUser = newForm2033[fieldName];

            // if there is no value for an old user, a signature may have been
            // added later.  So undefined -> {} is hardly a change worth capturing
            // and it's causing 500 errors if left unchecked
            if (oldUser?.user?.z_number !== newUser?.user?.z_number) {
              // if there is user entry, travel into it.
              if (oldUser?.user) {
                oldUser = oldUser.user;
                newUser = newUser.user;
              }

              old_value = oldUser?.z_number
                ? `${oldUser.name} (${oldUser?.z_number}, ${oldUser.group})`
                : null;
              new_value = newUser?.z_number
                ? `${newUser.name} (${newUser?.z_number}, ${newUser.group})`
                : null;
              fields.push({ name: fieldName, old_value, new_value });
            }
          } else if (fieldName === 'building_tas') {
            old_value = oldForm2033.not_ltcc.building_tas?.map(
              (building) => building.label
            );
            new_value = newForm2033.not_ltcc.building_tas?.map(
              (building) => building.label
            );
            fields.push({ name: fieldName, old_value, new_value });
          } else if (
            fieldName === 'fod' ||
            fieldName === 'general_criteria' ||
            fieldName === 'software_risk' ||
            fieldName === 'software_criteria'
          ) {
            const oldNameHandler =
              fieldName === 'general_criteria'
                ? oldForm2033?.[fieldName]
                : oldForm2033?.not_ltcc?.[fieldName];
            const newNameHandler =
              fieldName === 'general_criteria'
                ? newForm2033?.[fieldName]
                : newForm2033?.not_ltcc?.[fieldName];
            old_value = Object.keys(oldNameHandler).filter(
              (fieldKey) => oldNameHandler[fieldKey]
            );
            new_value = Object.keys(newNameHandler).filter(
              (fieldKey) => newNameHandler[fieldKey]
            );
            fields.push({ name: fieldName, old_value, new_value });
          } else if (fieldName === 'updated') {
            old_value = moment(oldForm2033.updated).format('LLL');
            new_value = moment(newForm2033.updated).format('LLL');
            fields.push({ name: fieldName, old_value, new_value });
          } else {
            fields.push({ name: fieldName, old_value, new_value });
          }

          //  if fields.name only contains whiteList then new version incrementation (newRev)
          newRev = fields.some((field) => whiteList.includes(field.name));
          if (newRev) {
            // if any field has been edited, increment the revision number,
            // but do so only once per submit.
            if (!versionIncremented) {
              form2033.__v += 1;
              versionIncremented = true;
            }
          }
        }
      });
    }
    //  if fields.name only contains noRevList then no version incrementation (!noRev)
    // if fields were updated, record them
    if (fields.length > 0) {
      // build up the new revision
      const revNum = form2033.__v;
      const revision = {
        date: moment(newForm2033.updated).format('L'),
        revNum,
        fields,
        user: {
          z_number: requestUser?.z_number,
          name: requestUser.name,
          group: requestUser.group,
        },
      };

      // if this is the first revision, the revision_history needs
      // to be initialized
      if (Array.isArray(form2033.revision_history)) {
        form2033.revision_history.push(revision);
      } else {
        form2033.revision_history = [revision];
      }
      // commit the changes
      form2033.__v = revNum;
    }
    form2033 = await this.findOneAndUpdate(
      { id: oldForm2033?.id },
      form2033,
      { new: true }
    ).lean();
    return form2033;
  },

  /**
   * Does a regex based search on the Form 2033 records to see if any String fields match the term
   * @param {String} term The search term provided by the user
   */
  async regexSearch(term) {
    // build the regex
    console.log('search term', term);
    const regex = new RegExp(term, 'i');

    // regex for software summary composite field
    const sqa = /^p1040|^esm|^c21|^STD/i;
    const software_designation = /^Developed$|^Configurable$|^Acquired$/i;
    const software_type = /^SS$|^SSS$|^SHADS$|^SMACS$|^RS$|^CC$/i;
    const srl = /^SRL 1$|^SRL 2$|^SRL 3$|^No SRL$/i;
    const ml = /^ML-/i;
    const ssc = /^Non|^SSC/i;

    // Split the term into an array based on software summary filters
    const softwareGradeSummary = term.split(', ')
      .filter((term) =>
        software_designation.test(term) ||
        software_type.test(term) ||
        sqa.test(term) ||
        srl.test(term) ||
        ml.test(term));

    // If there are more than one term found return the software summary search
    // This overwrides the regular search from executing
    if (softwareGradeSummary.length > 1) {
      let sqaPreRegex = softwareGradeSummary.filter((term) => sqa.test(term)).join('|');
      const softwareTypePreRegex = softwareGradeSummary.filter((term) => software_type.test(term)).join('|');
      const softwareDesignationPreRegex = softwareGradeSummary.filter((term) => software_designation.test(term)).join('|');
      const srlPreRegex = softwareGradeSummary.filter((term) => srl.test(term)).join('|').slice(-1);
      const mlPreRegex = softwareGradeSummary.filter((term) => ml.test(term)).join('|');
      const sscPreRegex = softwareGradeSummary.filter((term) => ssc.test(term)).join('|');

      // ESM C21 is the end user value but STD_342 is what we have in the database
      if (/^es|^c21/i.test(sqaPreRegex)) {
        sqaPreRegex = 'STD_342';
      }

      // Software Summary search is an $and statement to return only exact matches
      // and not a mix of partial matches
      // we return { $exists: true } so non-values don't falsely return no results
      return this.find({
        $and: [
          { software_type: softwareTypePreRegex ? new RegExp(softwareTypePreRegex, 'i') : { $exists: true } },
          { 'not_ltcc.software_designation': softwareDesignationPreRegex ? new RegExp(softwareDesignationPreRegex, 'i') : { $exists: true } },
          { srl: srlPreRegex ? new RegExp(srlPreRegex, 'i') : { $exists: true } },
          { 'not_ltcc.esm_management_level': mlPreRegex ? new RegExp(mlPreRegex, 'i') : { $exists: true } },
          { 'not_ltcc.esm_ssc_status': sscPreRegex ? new RegExp(sscPreRegex, 'i') : { $exists: true } },
          { 'not_ltcc.sqa': sqaPreRegex ? new RegExp(sqaPreRegex, 'i') : { $exists: true } },
        ]
      }, 'id description status software_name software_type version ' +
      'ltcc not_ltcc.sqa not_ltcc.software_designation not_ltcc.esm_software_id ' +
      'not_ltcc.esm_management_level not_ltcc.esm_ssc_status srl');
    }

    // Regular search function
    // Returns all matches across any and all fields
    return this.find({
      $or: [
        // Metadata
        { id: regex },
        { status: regex },
        { description: regex },
        { software_name: regex },
        { software_risk_type: regex },
        { software_risk_comments: regex },
        { software_state: regex },
        { software_type: regex },
        { srl: regex },
        { ulda_type: regex },
        { version: regex },
        // es_software: Object  Object advanced search options,
        // general_criteria: Object  Object advanced search options,
        { general_criteria_comments: regex },

        // not_ltcc
        // building_tas: Array, Array advanced search options,
        // fod: Object, Object advanced search options,
        { 'not_ltcc.sd_use': regex },
        { 'not_ltcc.sd_where': regex },
        { 'not_ltcc.sd_org': regex },
        { 'not_ltcc.sqa': regex },
        { 'not_ltcc.software_designation': regex },
        // software_criteria: Object, Object advanced search options,
        { 'not_ltcc.software_criteria_comments': regex },
        // software_risk: Object, Object advanced search options,
        { 'not_ltcc.srl_comments': regex },
        { 'not_ltcc.esm_software_id': regex },
        { 'not_ltcc.esm_management_level': regex },
        { 'not_ltcc.esm_ssc_status': regex },

        // SO
        { 'softwareowner.date': regex },
        { 'softwareowner.user.z_number': regex },
        { 'softwareowner.user.name': regex },
        { 'softwareowner.user.group': regex },

        // RLM
        { 'rlm.date': regex },
        { 'rlm.invalid_reason': regex },
        { 'rlm.status': regex },
        { 'rlm.user.z_number': regex },
        { 'rlm.user.name': regex },
        { 'rlm.user.group': regex },

        // ULDA
        { 'ulda.date': regex },
        { 'ulda.invalid_reason': regex },
        { 'ulda.status': regex },
        { 'ulda.user.z_number': regex },
        { 'ulda.user.name': regex },
        { 'ulda.user.group': regex },

        // SME
        { 'sme.date': regex },
        { 'sme.invalid_reason': regex },
        { 'sme.status': regex },
        { 'sme.user.z_number': regex },
        { 'sme.user.name': regex },
        { 'sme.user.group': regex },
      ],
      // This filters out all the 'Deleted' records implied $and operator
      status: { $ne: 'Deleted' },
    }, 'id description status software_name software_type version ltcc srl ' +
       'not_ltcc.esm_ssc_status not_ltcc.sqa not_ltcc.software_designation ' +
       'not_ltcc.esm_software_id not_ltcc.esm_management_level');
  },

}; // end Form2033Schema.statics

const Form2033 = db.model('form2033', Form2033Schema);

export default Form2033;
