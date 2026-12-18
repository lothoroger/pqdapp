import Report01 from './01_count_date_p1040';
import Report02 from './02_count_date_esm_ml';

const systemReports = [
  Report01,
  Report02,
];

function getSystemReport(id) {
  return systemReports.filter((report) => report.id === id)[0];
}

export default systemReports;
export { getSystemReport };
