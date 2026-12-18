import 'regenerator-runtime/runtime'; // fixes 'regeneratorRuntime is not defined' errors on async transformed functions
import express from 'express';

// Core module imports
import AuthRoutes from './Modules/Auth/auth.route';
import EmailRoutes from './Modules/Core/Emails/email.route';
import FileRoutes from './Modules/Core/Files/file.route';
import UserRoutes from './Modules/Core/Users/user.route';
import JobsRoutes from './Modules/Jobs/jobs.route';

// App Specific Module Imports
import ExhibitHRoutes from './Modules/ExhibitH/exhibit_h.route';
import ExhibitHMasterRoutes from './Modules/ExhibitH-Master-Feature/exhibit_h.route';
import DataSourceRoutes from './Modules/DataSources/data_source.route';
import ExhibitHQCRoutes from './Modules/ExhibitH-QC/exhibit_hqc.route';
import acceptanceplanRoutes from './Modules/AcceptancePlan/acceptanceplan.route';
import Form2033Routes from './Modules/Form2033';
import F2033Facilities from './Modules/F2033-Facilities/F2033_Facilities.route';
import { feature_flag } from '../feature_flags';
import feature_flagRoutes from '../feature_flags.route';
import ReportRoutes from './Modules/Reports';
const router = express.Router();

// health check routes
router.get('/health-check', (req, res) => res.send('OK'));
router.use('/email', EmailRoutes);

// Core api routes
router.use('/auth', AuthRoutes);
router.use('/files', FileRoutes);
router.use('/user', UserRoutes);

// App Specific Modules
router.use('/exhibit-hqc', ExhibitHQCRoutes);
router.use('/acceptanceplan', acceptanceplanRoutes);
router.use('/form2033', Form2033Routes);
router.use('/f2033/facilities', F2033Facilities);
router.use('/data-sources', DataSourceRoutes);
router.use('/feature_flags', feature_flagRoutes);
router.use('/jobs', JobsRoutes);
router.use('/report', ReportRoutes);

feature_flag('--master-exhibit-h')
  ? router.use('/exhibit-h', ExhibitHMasterRoutes)
  : router.use('/exhibit-h', ExhibitHRoutes);

export default router;
