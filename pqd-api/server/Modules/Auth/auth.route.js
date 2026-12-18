import express from 'express';

import authController from './auth.controller';
import passport from '../../../config/oauth2.config';

const router = express.Router();

router.route('/login')
  .get((req, res, next) => {
    req.session.originalUrl = req.query.originalUrl;
    next();
  }, passport.authenticate('oauth2'));

router.route('/oauth2-callback')
  .get((req, res, next) => {
    passport.authenticate('oauth2', {
      successRedirect: req.session.originalUrl,
      failureRedirect: '/api/auth/login-error'
    })(req, res, next);
  });

router.route('/login-success')
  .get(
    authController.isAuthenticated,
    (req, res) => {
      if (req.user) {
        res.json({
          success: true,
          message: 'User has successfully authenticated',
          user: req.user,
          cookies: req.cookies,
        });
      }
    }
  );

router.route('/login-error')
  .get(
    (req, res) => {
      res.status(401).json({
        success: false,
        message: 'User failed to authenticate'
      });
    }
  );

router.route('/logout')
  .get(
    (req, res) => {
      req.logOut();
      res.redirect('https://weblogin.lanl.gov');
    }
  );

export default router;
