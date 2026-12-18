import express from 'express';
import authController from './server/Modules/Auth/auth.controller';
import { features } from './feature_flags';
import config from './config/config';

const router = express.Router();
router.use(authController.isAuthenticated);
const envFeatures = features[config.env];
router.route('/all').get((req, res, next) => {
  res.send(envFeatures);
});

router.route('/all/:envOverride').get((req, res, next) => {
  const { envOverride } = req.params;
  const envFeaturesOverride = features[envOverride];
  res.send(envFeaturesOverride);
});

export default router;
