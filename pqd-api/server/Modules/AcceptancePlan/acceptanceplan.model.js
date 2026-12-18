import mongoose from 'mongoose';
import moment from 'moment';
import { nanoid } from 'nanoid';

// import EmailQueue from '../Core/Emails/email_queue';

import config from '../../../config/config';
import db from '../../../config/database';
import EmailQueue from '../Core/Emails/email_queue';
import { tsmeApproved } from './acceptanceplan.emails';
import ExhibitH from '../ExhibitH/exhibit_h.model';
import ExhibitHQC from '../ExhibitH-QC/exhibit_hqc.model';

let collection = 'acceptance-plan';

// testing creates a table with a random number at the end.
if (config.env === 'test') {
  collection = `${collection}-${nanoid()}`;
}

/**
 * TODO: Fill out the model with required fields. The PQSME/TSME are assumed but
 *       the roles may be other users.
 */
const acceptanceplanSchema = mongoose.Schema({
  acc_id: {
    type: String,
    unique: true,
  },
  acc_procurement_id: String,
  acc_pqd_type: String,
  add_user_one: {
    z_number: String,
    name: String,
    group: String,
  },
  add_user_two: {
    z_number: String,
    name: String,
    group: String,
  },
  exH_qd_09: Boolean,
  fd: String,
  FD102: {
    items: [{
      acc_crit: String,
      item_attr: String,
      item_desc: String,
      meth_acc: Object
    }],
    mlf102: String,
    other_comments: String,
    supplier_attr: Object,
    supplier_docs: String,
    tier_two_attr_0: Object,
    tier_two_attr_1: Object,
    tier_two_attr_2: Object,
    tier_two_attr_3: Object,
    tier_two_attr_4: Object,
    tier_two_attr_5: Object,
    tier_two_attr_6: Object,

    tier_three_attr_0: Object,
    tier_three_attr_1: Object,
    tier_three_attr_2: Object,
    tier_three_attr_3: Object,
    tier_three_attr_4: Object,

    tier_four_attr_0: Object,
    tier_four_attr_1: Object,
    tier_four_attr_2: Object,
    tier_four_attr_3: Object,
    tier_four_attr_4: Object,
    tier_four_attr_5: Object,

    tier_two_comments_0: String,
    tier_two_comments_1: String,
    tier_two_comments_2: String,
    tier_two_comments_3: String,
    tier_two_comments_4: String,
    tier_two_comments_5: String,
    tier_two_comments_6: String,

    tier_three_comments_0: String,
    tier_three_comments_1: String,
    tier_three_comments_2: String,
    tier_three_comments_3: String,
    tier_three_comments_4: String,

    tier_four_comments_0: String,
    tier_four_comments_1: String,
    tier_four_comments_2: String,
    tier_four_comments_3: String,
    tier_four_comments_4: String,
    tier_four_comments_5: String,

    tier_two_questions: Object,
    tier_three_questions: Object,
    tier_four_questions: Object,
    tier_five_questions: Object,

  },
  FD103: {
    other_comments: String,
    tier_one_comments_0: String,
    tier_one_comments_1: String,
    tier_one_comments_2: String,

    tier_proc_comments_0: String,
    tier_proc_comments_1: String,
    tier_proc_comments_2: String,

    tier_one_questions: Object,
  },

  FD104: {
    comments_state_two: Object,
    comments_state_three: Object,
    comments_state_four: Object,
    other_comments: String,
    plan_comment: String,
    plan_revision: String,
    plan_number: String,
    plan_type: String,
    receipts: Object,
    sampling_plan: Object,
    supplier_attr: Object,
    supplier_docs: String,
    tier_two_attr_0: Object,
    tier_two_attr_1: Object,
    tier_two_attr_2: Object,
    tier_two_attr_3: Object,
    tier_two_attr_4: Object,
    tier_two_attr_5: Object,
    tier_two_attr_6: Object,

    tier_three_attr_0: Object,
    tier_three_attr_1: Object,
    tier_three_attr_2: Object,
    tier_three_attr_3: Object,
    tier_three_attr_4: Object,

    tier_four_attr_0: Object,
    tier_four_attr_1: Object,
    tier_four_attr_2: Object,
    tier_four_attr_3: Object,
    tier_four_attr_4: Object,
    tier_four_attr_5: Object,

    tier_two_comments_0: String,
    tier_two_comments_1: String,
    tier_two_comments_2: String,
    tier_two_comments_3: String,
    tier_two_comments_4: String,
    tier_two_comments_5: String,
    tier_two_comments_6: String,

    tier_three_comments_0: String,
    tier_three_comments_1: String,
    tier_three_comments_2: String,
    tier_three_comments_3: String,
    tier_three_comments_4: String,

    tier_four_comments_0: String,
    tier_four_comments_1: String,
    tier_four_comments_2: String,
    tier_four_comments_3: String,
    tier_four_comments_4: String,
    tier_four_comments_5: String,

    tier_two_questions: Object,
    tier_three_questions: Object,
    tier_four_questions: Object,
    tier_five_questions: Object,
  },
  id: {
    type: String,
    unique: true,
  },
  locked: Boolean,
  ncrc: {
    z_number: String,
    name: String,
    group: String,
  },
  om: {
    z_number: String,
    name: String,
    group: String,
  },
  qd_09_comments: String,
  qd_09: Boolean,
  status: String,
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

acceptanceplanSchema.statics = {

  async clauseChecker(formData, id) {
    // Adding QD-09 to EXH when attr is true in acceptance plan
    const nestValues = formData[formData.fd];

    const attr = Object.keys(nestValues).some((key) =>
      nestValues[key].Attribute === true || formData.FD103?.tier_one_questions?.Oversight);
    const exhRecord = await ExhibitH.findOne({ id }).lean();
    const CGD_QC_03 = await ExhibitHQC.findOne({ qc: 'CGD-QC-03' }).lean();
    const IQV_QC_02 = await ExhibitHQC.findOne({ qc: 'IQV-QC-02' }).lean();
    const QD_09 = await ExhibitHQC.findOne({ qc: 'QD-09' }).lean();
    if (exhRecord?.clauses === undefined) {
      exhRecord.clauses = {};
    }
    if (attr) {
      if (exhRecord?.clauses[QD_09.id] !== true && formData.fd !== 'FD104' && !exhRecord.qd_09) {

        exhRecord.ExH_Part1.lanl_hold = 'Yes';
        exhRecord.ExH_Part1.qd_09_comments = formData.qd_09_comments;
        exhRecord.clauses[QD_09.id] = true;
        exhRecord.qd_09_acceptance = true;
      }
      if (formData.fd === 'FD104') {
        if (exhRecord?.clauses[IQV_QC_02.id] !== true && exhRecord.iesl.ml === 'No') {
          exhRecord.clauses[IQV_QC_02.id] = true;
        }
        if (exhRecord?.clauses[CGD_QC_03.id] !== true && exhRecord.iesl.ml === 'Yes') {
          exhRecord.clauses[CGD_QC_03.id] = true;
        }
      }
      await ExhibitH.findOneAndUpdate({ id }, exhRecord);
    }
    if (!attr && exhRecord?.qd_09_acceptance && !exhRecord.qd_09) {
      exhRecord.ExH_Part1.lanl_hold = 'No';
      exhRecord.ExH_Part1.qd_09_comments = '';
      exhRecord.clauses[QD_09.id] = false;
      await ExhibitH.findOneAndUpdate({ id }, exhRecord);
    }
  },

  async getNextId() {
    // This initial value is the first ID ever and will never be used again
    let nextId;
    // get the last record
    const lastAcc = await this.findOne({ acc_id: { $exists: true } })
      .select('acc_id')
      .sort({ created: -1 })
      .lean();

    // TODO: make this a function and call it as many times
    // as necessary to get a unique ID

    if (lastAcc) {
      const currentYear = moment().format('YYYY');
      const lastYear = lastAcc.acc_id.substring(4, 8);
      const lastId = parseInt(lastAcc.acc_id.substring(9));

      // if we are at the start of a new year, start the numbers over
      if (currentYear !== lastYear) {
        nextId = `ACC-${currentYear}-1`;
      } else {
        let existingRecord = true;

        // always do this once, increment again if nextId is already in use
        for (let i = 1; existingRecord; i++) {
          // generate the new number, ie. 00123
          const newAccNumber = `${lastId + i}`;

          // build the next pqd_id, ie. ACC-2021-00123
          nextId = `ACC-${currentYear}-${newAccNumber}`;

          // verify the qrl_id is not used already
          existingRecord = await this.findOne({ id: nextId });
        }
      }
    } else {
      // this is for testing and initial launch of the system
      const currentYear = moment().format('YYYY');
      nextId = `ACC-${currentYear}-1`;
    }

    return nextId;
  },

  /**
   * Creates a new record using the given form data
   * @param {Object} data The form data
   * @returns The newly created record
   */
  async add(formData, user) {
    // extract specific fields from the user who made the request
    const acc_id = await this.getNextId();
    const id = formData.id;
    const emails = new EmailQueue();

    // Form the record
    let data = {};
    if (formData.locked === false) {
      data = {
        ...formData,
        id,
        acc_id,
        tsme: {
          user,
          status: 'assigned'
        },
        status: 'Pending'
      };
    }
    if (formData.locked === true) {
      data = {
        ...formData,
        id,
        acc_id,
        tsme: {
          user,
          status: 'approved',
          date: formData.updated
        },
        status: 'Approved'
      };
      await this.clauseChecker(formData, id);
    }
    // get the newly created record without all the mongoose stuff
    await this.create(data);

    // get the newly created record without all the mongoose stuff
    const record = await this.get(id);
    if (data.status === 'Approved') {
      const tsme = record.tsme;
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
    const accplans = await this.find(query).lean();

    return accplans;
  },

  /**
   * Updates and existing record or creates a new one if it doesn't
   * exist using the information given
   * @param {Object} formData The entry form field data
   * @param {Object} user the user who submitted the update request
   * @returns The newly updated/created entry record
   */
  async update(formData, user) {
    let { id, tsme } = formData;
    const emails = new EmailQueue();
    // get the clause ids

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
    if (formData.locked === true) {
      update.status = 'Approved';
      update.tsme.status = 'approved';

      await this.clauseChecker(formData, id);

      await emails.push(tsme, tsmeApproved, { id });
    }

    // update the record
    const savedRecord = await this.findOneAndUpdate({ id }, update, { new: true }).lean();

    emails.sendAll();

    return savedRecord;
  },

  async delete(formData) {
    // delete the record
    const delRecord = await this.findOneAndDelete({ id: formData });
    return delRecord;
  },

  /**
   * Does a regex based search on the Acceptance Plan records to see if any String fields match the term
   * @param {String} term The search term provided by the user
   */
  async regexSearch(term) {
    // build the regex
    console.log('search term', term);
    const regex = new RegExp(term, 'i');

    return this.find({
      $or: [
        // Metadata
        { id: regex },
        { acc_id: regex },
        { status: regex },
        { 'tsme.user.name': regex },
        { 'tsme.user.z_number': regex },
        { acc_procurement_id: regex },
        { acc_pqd_type: regex },
        { fd: regex },
        { 'add_user_one.z_number': regex },
        { 'add_user_one.name': regex },
        { 'add_user_two.z_number': regex },
        { 'add_user_two.name': regex },
        // exH_qd_09: Boolean, Boolean in advanced search skipped

        // FD102
        //   FD102: {
        //   items: [{
        //     acc_crit: String,
        //     item_attr: String,
        //     item_desc: String,
        //     meth_acc: Object
        //   }],
        //   mlf102: String,
        //   other_comments: String,
        //   supplier_attr: Object,
        //   supplier_docs: String,
        //   tier_two_attr_0: Object,
        //   tier_two_attr_1: Object,
        //   tier_two_attr_2: Object,
        //   tier_two_attr_3: Object,
        //   tier_two_attr_4: Object,
        //   tier_two_attr_5: Object,
        //   tier_two_attr_6: Object,

        //   tier_three_attr_0: Object,
        //   tier_three_attr_1: Object,
        //   tier_three_attr_2: Object,
        //   tier_three_attr_3: Object,
        //   tier_three_attr_4: Object,

        //   tier_four_attr_0: Object,
        //   tier_four_attr_1: Object,
        //   tier_four_attr_2: Object,
        //   tier_four_attr_3: Object,
        //   tier_four_attr_4: Object,
        //   tier_four_attr_5: Object,

        //   tier_two_comments_0: String,
        //   tier_two_comments_1: String,
        //   tier_two_comments_2: String,
        //   tier_two_comments_3: String,
        //   tier_two_comments_4: String,
        //   tier_two_comments_5: String,
        //   tier_two_comments_6: String,

        //   tier_three_comments_0: String,
        //   tier_three_comments_1: String,
        //   tier_three_comments_2: String,
        //   tier_three_comments_3: String,
        //   tier_three_comments_4: String,

        //   tier_four_comments_0: String,
        //   tier_four_comments_1: String,
        //   tier_four_comments_2: String,
        //   tier_four_comments_3: String,
        //   tier_four_comments_4: String,
        //   tier_four_comments_5: String,

        //   tier_two_questions: Object,
        //   tier_three_questions: Object,
        //   tier_four_questions: Object,
        //   tier_five_questions: Object,

        // },
        // FD103: {
        //   other_comments: String,
        //   tier_one_comments_0: String,
        //   tier_one_comments_1: String,
        //   tier_one_comments_2: String,

        //   tier_proc_comments_0: String,
        //   tier_proc_comments_1: String,
        //   tier_proc_comments_2: String,

        //   tier_one_questions: Object,
        // },

        // FD104: {
        //   comments_state_two: Object,
        //   comments_state_three: Object,
        //   comments_state_four: Object,
        //   other_comments: String,
        //   plan_comment: String,
        //   plan_revision: String,
        //   plan_number: String,
        //   plan_type: String,
        //   receipts: Object,
        //   sampling_plan: Object,
        //   supplier_attr: Object,
        //   supplier_docs: String,
        //   tier_two_attr_0: Object,
        //   tier_two_attr_1: Object,
        //   tier_two_attr_2: Object,
        //   tier_two_attr_3: Object,
        //   tier_two_attr_4: Object,
        //   tier_two_attr_5: Object,
        //   tier_two_attr_6: Object,

        //   tier_three_attr_0: Object,
        //   tier_three_attr_1: Object,
        //   tier_three_attr_2: Object,
        //   tier_three_attr_3: Object,
        //   tier_three_attr_4: Object,

        //   tier_four_attr_0: Object,
        //   tier_four_attr_1: Object,
        //   tier_four_attr_2: Object,
        //   tier_four_attr_3: Object,
        //   tier_four_attr_4: Object,
        //   tier_four_attr_5: Object,

        //   tier_two_comments_0: String,
        //   tier_two_comments_1: String,
        //   tier_two_comments_2: String,
        //   tier_two_comments_3: String,
        //   tier_two_comments_4: String,
        //   tier_two_comments_5: String,
        //   tier_two_comments_6: String,

        //   tier_three_comments_0: String,
        //   tier_three_comments_1: String,
        //   tier_three_comments_2: String,
        //   tier_three_comments_3: String,
        //   tier_three_comments_4: String,

        //   tier_four_comments_0: String,
        //   tier_four_comments_1: String,
        //   tier_four_comments_2: String,
        //   tier_four_comments_3: String,
        //   tier_four_comments_4: String,
        //   tier_four_comments_5: String,

        //   tier_two_questions: Object,
        //   tier_three_questions: Object,
        //   tier_four_questions: Object,
        //   tier_five_questions: Object,
        // },

        // NCRC
        { 'ncrc.z_number': regex },
        { 'ncrc.name': regex },
        { 'ncrc.group': regex },

        // OM
        { 'om.z_number': regex },
        { 'om.name': regex },
        { 'om.group': regex },

        // QD-09
        { qd_09_comments: regex },

        // qd_09: Boolean, Boolean in advanced search skipped

        // TSME
        { 'tsme.user.z_number': regex },
        { 'tsme.user.name': regex },
        { 'tsme.user.group': regex },
        { 'tsme.status': regex },
        { 'tsme.date': regex },
      ],
    }, 'id acc_id fd acc_procurement_id status acc_pqd_type');
  },

}; // end

const AcceptancePlan = db.model('acceptance-plan', acceptanceplanSchema);

export default AcceptancePlan;
