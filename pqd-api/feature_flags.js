import config from './config/config';

export const features = {
  production: [
  ],
  beta: [

  ],
  development: [
  ],
  available: [
    '--form2033-jobs',
    '--master-exhibit-h',
    'IQPA-10919',
    '--form2033-(SS)',
    '--form2033-(tab&redirect)',
    '--form2033-(reports)',
    '--pqd-search'
  ]
};

/**
 * Determines if features are activated in each environment
 *
 * @param {String} flag A feature flag to check
 * @returns {Boolean} true if a feature should be active, false if not
 */
export function feature_flag(flag) {
  return Boolean(features[config.env]?.includes(flag));
}
