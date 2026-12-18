import config, { makeRequest } from './api/config';

/**
 * The PQD Feature Flag API
 */
class FeatureFlags {
  /**
   * @returns {Array} of feature flags for the current env
   */
  getAll() {
    return makeRequest({
      url: `${config.api.url}/feature_flags/all`,
      source: 'FeatureFlags.getAll()',
    });
  }

  /**
   * @param {String} envOverride accept a string {'development', 'beta', or 'production'}
   * to override the env you are current in
   * @returns {Array} of feature flags for the select env
   */
  getAllEnvOverride(envOverride) {
    return makeRequest({
      url: `${config.api.url}/feature_flags/all/${envOverride}`,
      source: `FeatureFlags.getAllEnvOverride(${envOverride})`,
    });
  }
}

const Feature_Flags = new FeatureFlags();

export default Feature_Flags;
