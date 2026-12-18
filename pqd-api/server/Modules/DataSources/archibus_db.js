/**
 * Archibus uses oracle DB as it's backend so this
 * module queries the oracle DB directly
 */

// Archibus Query
// exaple output {
//   UNIQUE_ID: '35-0213-BUTIL1',
//   TA: '35',
//   BLDG_NUM: '213',
//   TA_BLDG: '35-0213',
//   RM_ID: 'BUTIL1',
//   RM_CATEGORY: 'SERV',
//   RM_TYPE: 'MECHANICAL',
//   RAD_ORG_CODE: 'ALDPS',
//   FOD_ORG_CODE: 'STO',
//   FOD_DESC: 'SCIENCE AND TECHNOLOGY OPERATION',
//   STATUS: 'Active'
// }
/* This for reference is the query DEVONWAY uses to get all the data it needs.
const rogerQuery = `
  select distinct case
  when rm.rm_id is not null
  then concat(concat(ls.struct_id, '-'), rm.rm_id) else ls.struct_id end as unique_id,
    substr(ls.struct_id, 0, 2) as TA,
    ls.bldg_num,
    ls.struct_id as TA_BLDG,
    rm.rm_id,
    rm.rm_cat as RM_CATEGORY,
    (select description from ods.rmtype where rm_type = rm.rm_type) as RM_TYPE,
    ls.rad_org_code,
    ls.fod_org_code,
    fc.fod_org_name as FOD_DESC,
    'Active' as STATUS
  from ods.lanl_structure ls left join ods.rm on (ls.struct_id = rm.bl_id),
      ods.lanl_fod_org fc,
      ods.rmtype rt where ls.fod_org_code = fc.fod_org_code and (
        (ls.structure_type_code = 'OSF' and ls.lanl_stat_code = 'A') OR
        (ls.structure_type_code = 'BLDG' and ((ls.lanl_stat_code IN('A', 'E', 'P') or ls.lanl_stat_code is NULL)))
      )`;
*/

import oracledb from 'oracledb';
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

const connectionInfo = {
  user: 'APP_DEVONWAY',
  password: 'Aug13#f555',
  connectString: '(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=ex01-scan.lanl.gov)(PORT=1521))(CONNECT_DATA=(SERVER=DEDICATED)(SERVICE_NAME=ODSPRODRPT)))',
};

/**
 * Let's be practical here, the list of TA's is almost never
 * going to change from the day I generated this list (6/2/21).
 * So for the sake of speed and not having to enter a leap request,
 * we are just going to return this list.  However I will write a
 * test that checks this list against what's in oracle, just to check
 * every time we run the whole test suite.  That should be often enough
 */
const TA_LIST = [
  'TA-00', 'TA-01', 'TA-02', 'TA-03', 'TA-04', 'TA-05',
  'TA-06', 'TA-07', 'TA-08', 'TA-09', 'TA-10', 'TA-11',
  'TA-12', 'TA-13', 'TA-14', 'TA-15', 'TA-16', 'TA-17',
  'TA-18', 'TA-19', 'TA-20', 'TA-21', 'TA-22', 'TA-23',
  'TA-24', 'TA-25', 'TA-26', 'TA-27', 'TA-28', 'TA-29',
  'TA-30', 'TA-31', 'TA-32', 'TA-33', 'TA-34', 'TA-35',
  'TA-36', 'TA-37', 'TA-39', 'TA-40', 'TA-41', 'TA-42',
  'TA-43', 'TA-44', 'TA-45', 'TA-46', 'TA-47', 'TA-48',
  'TA-49', 'TA-50', 'TA-51', 'TA-52', 'TA-53', 'TA-54',
  'TA-55', 'TA-57', 'TA-58', 'TA-59', 'TA-60', 'TA-61',
  'TA-62', 'TA-63', 'TA-64', 'TA-65', 'TA-66', 'TA-67',
  'TA-68', 'TA-69', 'TA-70', 'TA-71', 'TA-72', 'TA-73',
  'TA-74', 'TA-90', 'TA-91', 'TA-99', 'TA-CA', 'TA-DC',
  'TA-GA', 'TA-IL', 'TA-LS', 'TA-NV', 'TA-NY', 'TA-TX',
  'TA-ZZ'
];

class ArchibusDB {
  /**
   * See comment on TA_LIST
   * @returns The TA_LIST
   */
  getTAs = () => Promise.resolve(TA_LIST);

  /**
   * Reads the TA list out of Oracle for comparison
   * @returns A list of TA's from Oracle
   */
  async getTAsFromOracle() {
    // connect to the DB
    const conn = await oracledb.getConnection(connectionInfo);

    // get the data
    const result = await conn.execute(`
      select distinct substr(struct_id, 0, 2) as TA
      from ods.lanl_structure
    `);

    // format into a list of strings with TA prefixes
    const TAs = result.rows.map((row) => `TA-${row.TA}`).sort();

    return TAs;
  }
}

const archibusDB = new ArchibusDB();

export default archibusDB;
