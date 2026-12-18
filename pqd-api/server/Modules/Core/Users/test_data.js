import Joi from 'joi';

// The Shema of what we expect to get back from the webservices endpoint.
// If get request matches this, then we can use the hardcoded
// data below for all functionality testing and not get caught
// up in org/rlm change stuff.
export const employeeResultSchema = Joi.object({
  z_number: Joi.string(),
  last_name: Joi.string(),
  first_name: Joi.string(),
  full_name: Joi.string(),
  email: Joi.string(),
  group: Joi.string(),
  division: Joi.string().allow(null),
  ald: Joi.string().allow(null),
  dd: Joi.string().allow(null),
  rlm_znumber: Joi.string(),
  rlm_name: Joi.string(),
  rlm_group: Joi.string(),
  term_date: Joi.string().allow(null),
});

export const employeeResult = {
  z_number: 'test01',
  last_name: 'Username01',
  first_name: 'Test',
  full_name: 'Test Username01',
  email: 'testEmail01@lanl.gov',
  group: 'ADS-MAS',
  division: 'ADS-DO',
  ald: 'ALDBUS',
  dd: 'DDOPS',
  rlm_znumber: 'test02',
  rlm_name: 'Test Username02',
  rlm_group: 'ADS-MAS',
  term_date: null
};

export const employeeManagerResult = {
  z_number: 'test02',
  last_name: 'Username02',
  first_name: 'Test',
  full_name: 'Test Username02',
  email: 'testEmail02@lanl.gov',
  group: 'ADS-MAS',
  division: 'ADS-DO',
  ald: 'ALDBUS',
  dd: 'DDOPS',
  rlm_znumber: 'test03',
  rlm_name: 'Test Username03',
  rlm_group: 'ADS-DO',
  term_date: null,
};
