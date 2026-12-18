import { createContext, useState, useEffect, useContext } from 'react';
import Feature_Flags from './feature_flag_API';
import config from './api/config';

const FeatureFlagContext = createContext();

export const useFeatureFlag = () => {
  return useContext(FeatureFlagContext);
};

export const FeatureFlagProvider = ({ children }) => {
  const [featureFlag, setFeatureFlag] = useState([]);
  // eslint-disable-next-line no-undef
  const envOverride = JSON.parse(localStorage.getItem('envOverride'));
  useEffect(() => {
    async function getFeatureFlags() {
      const { data, error } = await Feature_Flags.getAll();
      if (error) {
        return;
      }
      setFeatureFlag(data);
    }
    async function getFeatureFlagsOverride(envOverride) {
      const { data, error } = await Feature_Flags.getAllEnvOverride(envOverride);
      if (error) {
        return;
      }
      setFeatureFlag(data);
    }
    if (envOverride && config.env !== 'production') {
      getFeatureFlagsOverride(envOverride);
    } else {
      getFeatureFlags();
    }
  }, []);

  return (
    <FeatureFlagContext.Provider value={featureFlag}>
      {children}
    </FeatureFlagContext.Provider>
  );
};
