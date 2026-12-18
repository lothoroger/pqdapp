import mongoose from 'mongoose';
import config from '../../../config/config';
import { nanoid } from 'nanoid';
import db from '../../../config/database';

let collection = 'F2033-Facilities';

// testing creates a table with a random number at the end.
if (config.env === 'test') {
  collection = `${collection}-${nanoid()}`;
}

const F2033FacilitiesSchema = mongoose.Schema(
  {
    status: String,
    label: String,
    id: {
      type: Number,
      unique: true,
    },
    locked: Boolean,
    user: {
      z_number: String,
      name: String,
      group: String,
    },
  },
  {
    collection,
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  }
);

F2033FacilitiesSchema.statics = {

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
        group,
      },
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
      if (role === 'F2033 Admin') {
        query[`${role}.z_number`] = user.z_number;
      } else {
        query[`${role}.user.z_number`] = user.z_number;
      }
    }

    // search for the records
    const facilities = await this.find(query).lean();

    return facilities;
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
        group,
      },
    };

    // update the record
    const savedRecord = await this.findOneAndUpdate({ id }, update, {
      new: true,
    }).lean();

    return savedRecord;
  },

}; // end F2033FacilitiesSchema.statics

const F2033Facilities = db.model('F2033Facilities', F2033FacilitiesSchema);

export default F2033Facilities;
