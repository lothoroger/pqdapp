import passport from 'passport';
import { Strategy } from 'passport-oauth2';
import User from '../server/Modules/Core/Users/user.model';
import config from '../config/config';

// Create a new Auth strategy
const oAuth2Strategy = new Strategy(
  {
    authorizationURL: 'https://idp.lanl.gov/as/authorization.oauth2',
    tokenURL: 'https://idp.lanl.gov/as/token.oauth2',
    clientID: config.clientID,
    clientSecret: config.clientSecret,
    callbackURL: config.clientCallback,
  },
  async (accessToken, refreshToken, profile, cb) => {
    // Decode the access token to extract the z_number from the payload
    try {
      const tokenPayload = JSON.parse(Buffer.from(accessToken.split('.')[1], 'base64').toString());
      const user = await User.get(tokenPayload.sub);
      return cb(null, user);

    } catch (error) {
      console.error('Error decoding access token:', error);
      return cb(error);
    }
  }
);

// serializing functions
passport.serializeUser((user, cb) => {
  // extract the z_number from the profile and save it into the session
  cb(null, user.z_number);
});

passport.deserializeUser((z_number, cb) => {
  User.get(z_number)
    .then((user) => {
      cb(null, user);
    })
    .catch((error) => {
      console.error('ERROR: deserializeUser() failed');
      cb(error);
    });
});

passport.use(oAuth2Strategy);

export default passport;
