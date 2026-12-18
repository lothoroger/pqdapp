/* eslint-disable max-len */
import httpStatus from 'http-status';
import config from '../../../../config/config';
import sql from 'mssql';

const sqlConfig = {
  database: 'EnterpriseData',
  server: config.employeeDB.server,
  user: config.employeeDB.user,
  password: config.employeeDB.password,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  },
  options: {
    trustServerCertificate: true,
  }
};

class EmployeeAPI {
  /**
   * Makes the http request to get the user's employee data.
   * @param {String|Array} z_number A single or list of EmployeeID's
   */
  async getEmployee(z_number) {

    let z_array = z_number;
    if (!Array.isArray(z_number)) {
      z_array = [z_number];
    }

    const query = `
      SELECT 
        emp.EmployeeNumber as z_number,
        emp.LastName AS last_name,
        emp.FirstName AS first_name,
        CONCAT(emp.FirstName, ' ', ISNULL(emp.MiddleNames + ' ', ''), emp.LastName, ISNULL(' (' + emp.PreferredFirstName + ')', '')) AS full_name,
        emp.EmailAddress as email,
        org.ShortDescription AS [group], -- Use brackets because 'group' is a reserved word
        org.DivisionShortDescription as division,
        org.ADShortDescription as ald,
        org.PADShortDescription as dd,
        rlm.EmployeeNumber as rlm_znumber,
        CONCAT(rlm.FirstName, ' ', ISNULL(rlm.MiddleNames + ' ', ''), rlm.LastName, ISNULL(' (' + rlm.PreferredFirstName + ')', '')) AS rlm_name,
        rlm_org.ShortDescription as rlm_group,
        emp.TermDate as term_date
      FROM dbo.Employees emp 
        LEFT JOIN dbo.Organizations org ON emp.OrgCode = org.OrgCode
        LEFT JOIN dbo.Employees rlm on emp.ManagerEmployeeNumber = rlm.EmployeeNumber
        LEFT JOIN dbo.Organizations rlm_org ON rlm.OrgCode = rlm_org.OrgCode
      WHERE emp.EmployeeNumber IN ('${z_array.join('\',\'')}')
    `;

    try {
      await sql.connect(sqlConfig);
      const result = await sql.query(query);

      // if nothing was found return null
      if (result.recordset.length === 0) {
        if (config.env !== 'test') {
          console.log(`Employee not found: ${z_number}`);
        }

        return null;
      }

      // if there is only one result, return it. Otherwise return the whole set
      if (result.recordset.length === 1) {
        return result.recordset[0];
      } else {
        return result.recordset;
      }
    } catch (error) {
      if (config.env !== 'test') {
        console.error(error);
      }

      return null;
    }
  }

  /**
   * Searches the name, group, or z_number of an employee and returns matching results.
   * Replaces the old LDAP search. The result shape matches what the UI expects.
   * @param {String} term The term to match to either name, group, or z_number
   * @returns A list of { email, firstname, group, z_number, lastname, name }
   */
  async employeeSearch(term) {
    const sp_term = term.split(' ').filter((t) => t.length > 0);
    let whereClause = '';

    // Write out all possible combinations of terms up to 3
    // got 4 terms? like seriously, you haven't found the person you're looking for yet?
    if (sp_term.length === 1) {
      whereClause = `
        (z_number LIKE '%${term}%'
          OR [group] LIKE '${term}%'
          OR name LIKE '%${term}%')`;
    } else if (sp_term.length === 2) {
      const [term1, term2] = sp_term;
      whereClause = `
        (name = '${term}'
            OR name LIKE '%${term1}%${term2}%'
            OR name LIKE '%${term2}%${term1}%')`;
    } else if (sp_term.length === 3) {
      const [term1, term2, term3] = sp_term;
      whereClause = `
        (name = '${term}'
            OR name LIKE '%${term1}%${term2}%${term3}%'
            OR name LIKE '%${term1}%${term3}%${term2}%'
            OR name LIKE '%${term2}%${term3}%${term1}%'
            OR name LIKE '%${term2}%${term1}%${term3}%'
            OR name LIKE '%${term3}%${term1}%${term2}%'
            OR name LIKE '%${term3}%${term2}%${term1}%')`;
    } else {
      throw new Error(httpStatus.BAD_REQUEST);
    }

    // Develop the Query
    const query = `
      WITH employee_data AS (
        SELECT
          emp.EmployeeNumber as z_number,
          emp.FirstName AS firstname,
          emp.LastName AS lastname,
          CONCAT(emp.FirstName, ' ', ISNULL(emp.MiddleNames + ' ', ''), emp.LastName, ISNULL(' (' + emp.PreferredFirstName + ')', '')) AS name,
          emp.EmailAddress as email,
          emp.TermDate as term_date,
          org.ShortDescription AS [group] -- Use brackets because 'group' is a reserved word
        FROM dbo.Employees emp
          LEFT JOIN dbo.Organizations org ON emp.OrgCode = org.OrgCode
      )

      SELECT TOP (500) z_number, firstname, lastname, name, email, [group]
      FROM employee_data
      WHERE ${whereClause} AND term_date IS NULL AND z_number NOT LIKE 'i%'
    `;

    let records = [];
    try {
      // connect and run the query
      await sql.connect(sqlConfig);
      const result = await sql.query(query);

      // save the results
      records = result.recordset;

      // if nothing was found, log it for fun
      if (result.recordset.length === 0 && config.env !== 'test') {
        console.log(`employeeSearch() returned no results for "${term}"`);
      }
    } catch (error) {
      // log the error and return null
      if (config.env !== 'test') {
        console.error(error);
      }
    }

    return records;
  }

  /**
   * Fetches an object of with z_numbers as keys and the employee record as the value ie. { 'test01': record }
   * @param {Array} z_numbers A list of EmployeeID's
   * @returns Object
   */
  async getIndexedEmployeeList(z_numbers) {
    const employees = await this.getEmployee(z_numbers);

    // build an index for quick look up
    let employeeIndex = {};
    if (Array.isArray(employees)) {
      employees.forEach((r) => (employeeIndex[r.z_number] = r));
    } else {
      // if not an array, then z_numbers had only one element and employees is a single record as a result
      employeeIndex = { [z_numbers[0]]: employees };
    }

    return employeeIndex;
  }
}

const EmployeeApi = new EmployeeAPI();
export default EmployeeApi;
