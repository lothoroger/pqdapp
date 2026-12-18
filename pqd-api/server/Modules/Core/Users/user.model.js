import mongoose from 'mongoose';
import { nanoid } from 'nanoid';
import axios from 'axios';
import union from 'lodash.union';

import config from '../../../../config/config';
import dbApp from '../../../../config/database';
import EmployeeApi from './employee_api';

let collection = 'users';

// tesing creates a table with a random number at the end.
if (config.env === 'test') {
  collection = `${collection}-${nanoid()}`;
}

const USER_ROLES = {
  // System Roles
  'Super Admin': 'supAdmin',
  developer: 'dev',

  // ExH & Acceptance Roles
  'ExhibitH & Accept Admin': 'exHAccAdmin',
  TSME: 'tsme', // Technical Subject Matter Expert

  // F2033 Roles
  'F2033 Admin': 'F2033Admin',
  'F2033 Editor': 'F2033Editor',
  SME: 'sme', // SQA-SME
};

const UserSchema = new mongoose.Schema({
  name: String,
  group: String,
  reports: [{
    id: String,
    title: String,
    fields: Object,
    filters: Array,
    order: Array,
  }],
  roles: [String],
  z_number: {
    type: String,
    unique: true,
  },
}, {
  collection,
  timestamps: {
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
});

UserSchema.statics = {
  /**
   * Adds a new user into the User collection
   * @param {Object} formData The data sent by the request
   * @returns The user object
   */
  async add(formData) {
    const { z_number, roles } = formData;
    let update = formData;
    const user = await this.findOne({ z_number });

    // if user exists, merge roles
    if (user) {
      update = { roles: union(user.roles, roles) };
    }

    await this.findOneAndUpdate({ z_number }, update, { upsert: true }).lean();

    return this.get(z_number);
  },

  /**
   * Get's employee data, adds the local user data, and returns the full user
   * @param {String} z_number The Z# of the user to get
   */
  async get(z_number) {
    // const getId = getCounter += 1;
    // if (config.env !== 'test') {
    //   console.time(`User.get(${z_number}, ${getId})`);
    // }

    // Fail gracefully when no z_number passed in
    if (!z_number) {
      if (config.env !== 'test') {
        console.log('User.get() called with z_number undefined');
      }

      // console.timeEnd(`User.get(${z_number}, ${getId})`);
      return null;
    }

    try {
      // fetch the employee from webservices
      const emp = await EmployeeApi.getEmployee(z_number);

      // if the employee exists
      if (emp) {
        // get the user out of the database
        const dbUser = await this.findOne({ z_number }).lean();
        const roles = await this.getRoles(z_number, dbUser);

        // Merge all the data into a user object
        const user = {
          ald: emp.ald,
          dd: emp.dd,
          division: emp.division,
          email: emp.email,
          first_name: emp.first_name,
          group: emp.group,
          name: emp.full_name,
          rlm: {
            name: emp.rlm_name,
            group: emp.rlm_group,
            z_number: emp.rlm_znumber,
          },
          roles: roles || [],
          z_number,
        };

        // if (config.env !== 'test') {
        //   console.timeEnd(`User.get(${z_number}, ${getId})`);
        // }

        return user;
      }

    } catch (err) {
      // console.timeEnd(`User.get(${z_number}, ${getId})`);
      throw new Error(`User.get(${z_number}) failed: ${err}`);
    }

    // console.timeEnd(`User.get(${z_number}, ${getId})`);
    return null;
  },

  /**
   * Gets all the users from the User Collection
   */
  async getAll() {
    // get the db records
    let users = await this.find();

    // flesh out the user with employee data
    users = await Promise.all(users.map((user) => this.get(user.z_number)));

    // filter anyone that came up null as in, not an employee anymore
    users = users.filter((user) => Boolean(user));

    return users;
  },

  /**
   * Gets all users with a specific role
   * @param {string} role The role to search on
   * @param {string} suppressGet This is a flag on whether or not to get the rest of the user record or not.
   */
  async findByRole(role, suppressGet) {
    const users = await this.find({ roles: role });
    return Promise.all(users.map((user) => {
      // don't flesh out the users
      if (suppressGet) { return user; }

      // flesh out each user
      return this.get(user.z_number);
    }));
  },

  /**
   * Adds the given roles to the user
   * @param {String} z_number The Z# of the user
   * @param {String, Array} role A role or list of roles
   */
  addRole(z_number, role) {
    const roles = Array.isArray(role)
      ? { roles: { $each: role } }
      : { roles: role };

    const updateData = { $addToSet: roles };

    return this.findOneAndUpdate({ z_number }, updateData, { new: true, upsert: true }).exec();
  },

  /**
   * Overwrites the given roles to the user and appends 'dev' in case they forgot
   * @param {String} z_number The Z# of the user
   * @param {String, Array} role A role or list of roles
   */
  async setRoles(z_number, rolesArray) {
    const updateRoles = { roles: rolesArray };
    return this.findOneAndUpdate({ z_number }, updateRoles, { new: true, upsert: true }).exec();
  },

  /**
   * Merges DB roles with the external P-TSME role by contacting the cert-qual application
   * @param {String} z_number The Employee ID
   * @param {Object} dbUser The DB record
   * @returns Array of roles
   */
  async getRoles(z_number, dbUser) {
    const roles = dbUser?.roles || [];
    try {
      const key = config.cqAPIKey;

      let baseURL = 'https://cq';
      if (/dev|localhost/.test(config.origin)) {
        baseURL = 'https://cq-dev';
      } else if (/beta/.test(config.origin)) {
        baseURL = 'https://cq-beta';
      }

      const is_TSME = await axios({
        method: 'get',
        url: `${baseURL}.lanl.gov/api/cq/cert-active/tsme/${z_number}/${key}`
      });
      if (is_TSME.data === 'ACTIVE') {
        roles.push('tsme');
      }

    } catch (err) {
      console.error(`Error occured in USER_API.getRoles(${z_number}):`, err);
    }

    return roles;
  },

  /**
   * Removes the given roles from the user
   * @param {String} z_number The Z# of the user
   * @param {String, Array} role A role or list of roles
   */
  deleteRole(z_number, role) {
    const roles = Array.isArray(role)
      ? { roles: { $in: role } }
      : { roles: role };

    return this.findOneAndUpdate({ z_number }, { $pull: roles }, { new: true }).exec();
  },

  /**
   * Search Employees by Name, Z#, group via EmployeeApi (EnterpriseData)
   * @param {String} term The search term that may be a full or partial name, group, or Z#
   */
  async search(term) {
    const results = await EmployeeApi.employeeSearch(term);

    return results.map((r) => ({
      email: r.email,
      firstname: r.firstname,
      group: r.group,
      z_number: r.z_number,
      lastname: r.lastname,
      name: r.name,
    }));
  },

  /**
   * SAVED REPORTS FUNCTIONS
   */

  /**
   * Saves a report by creating a new one or updating the
   * existing one with the same title
   * @param {String} z_number The user making the request
   * @param {Object} formData The data sent to save.
   */
  async saveReport(z_number, formData) {
    const id = nanoid();

    const update = { $addToSet: { reports: { ...formData, id } } };

    await this.findOneAndUpdate({ z_number }, update, { new: true, upsert: true }).exec();

    return id;
  },

  /**
   * Gets a report from a users profile and return it.
   * @param {String} id The ID of the report
   * @return {Object} The report if found or null if not.
   */
  async getReport(id) {
    // get the record with the report on it
    const record = await this.findOne({ reports: { $elemMatch: { id } } }).lean();

    // extract the report from the list of reports
    if (record) {
      return record?.reports?.filter((report) => report.id === id)[0];
    }

    return null;
  },

  /**
   * Gets all the reports a user has stored
   * @param {String} z_number The user making the request
   * @return {Object} The report if found or null if not.
   */
  async getAllReports(z_number) {

    // get the record with the report on it
    const { reports } = await this.findOne({ z_number }).lean();

    return reports || [];
  },

  /**
   * Updates an existing report with new title and criteria
   * @param {String} z_number The user making the request
   * @param {Ojbect} formData The new report data
   */
  async updateReport(z_number, formData) {
    // get the record with the report on it
    const record = await this.findOne({ z_number }).lean();

    // replace the matching report with updated report
    const reports = record.reports.map((report) => {
      if (report.id === formData.id) {
        return formData;
      }

      return report;
    });

    return this.findOneAndUpdate({ z_number }, { $set: { reports } }, { new: true }).lean();
  },

  /**
   * Deletes a report from the user's saved reports
   * @param {String} z_number The Z# of the report owner
   * @param {Object} id The ID of the report to delete
   */
  async deleteReport(z_number, id) {
    // get the record with the report on it
    const record = await this.findOne({ z_number }).lean();

    // replace the matching report with updated report
    const reports = record?.reports?.filter((report) => report.id !== id);

    return this.findOneAndUpdate({ z_number }, { $set: { reports } }, { new: true }).lean();
  },
};

const User = dbApp.model('User', UserSchema);

/**
 * @typedef User
 */
export default User;
export { USER_ROLES };
