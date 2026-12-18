import mongoose from 'mongoose';
import { nanoid } from 'nanoid';

// import EmailQueue from '../Core/Emails/email_queue';
// import { tsmeApproved, tsmeReturned, tsmeResubmit } from './exhibit_h.emails';

import config from '../../../config/config';
import db from '../../../config/database';

let collection = 'exhibit-hqc';

// testing creates a table with a random number at the end.
if (config.env === 'test') {
  collection = `${collection}-${nanoid()}`;
}

const ExhibitHQCSchema = mongoose.Schema({
  activated: String,
  description: String,
  id: {
    type: Number,
    unique: true,
  },
  locked: Boolean,
  qc: String,
  title: String,
  user: {
    z_number: String,
    name: String,
    group: String,
  }
}, {
  collection,
  timestamps: {
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
  },
});

ExhibitHQCSchema.statics = {

  async getNextId() {
    // This initial value is the first ID ever and will never be used again
    let nextId;

    // get the last record
    const lastExhibitHQC = await this.findOne({ id: { $exists: true } })
      .select('id')
      .sort({ id: -1 })
      .lean();

    if (lastExhibitHQC) {
      nextId = parseInt(lastExhibitHQC.id) + 1;
    }

    return nextId || 1;
  },

  /**
   * Creates a new record using the given form data
   * @param {Object} data The form data
   * @returns The newly created record
   */
  async add(formData, user) {
    // extract specific fields from the user who made the request
    const { name, z_number, group } = user;
    const id = await this.getNextId();

    // Form the record
    const data = {
      ...formData,
      id,
      user: {
        name,
        z_number,
        group
      }

    };

    await this.create(data);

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
    const exhibits = await this.find(query).lean();

    return exhibits;
  },

  /**
   * Updates and existing record or creates a new one if it doesn't
   * exist using the information given
   * @param {Object} formData The entry form field data
   * @param {Object} user the user who submitted the update request
   * @returns The newly updated/created entry record
   */
  async update(formData, user) {
    const { id } = formData;
    const { name, z_number, group } = user;
    // get the clause ids
    const update = {
      ...formData,
      id,
      user: {
        name,
        z_number,
        group
      }

    };

    // update the record
    const savedRecord = await this.findOneAndUpdate({ id }, update, { new: true }).lean();

    return savedRecord;
  },

  async delete(formData) {
    // delete the record
    const delRecord = await this.findOneAndDelete({ id: formData });
    return delRecord;
  },

}; // end ExhibitHQCSchema.statics

const ExhibitHQC = db.model('ExhibitHQC', ExhibitHQCSchema);

export default ExhibitHQC;
