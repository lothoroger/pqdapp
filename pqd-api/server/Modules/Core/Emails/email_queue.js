import User, { USER_ROLES } from '../Users/user.model';
import { from, sendEmails, transport } from '../../../../config/email.config';

/**
 * Sends an email if emails are turned on in the config
 * @param {String} to The receiving email address
 * @param {String} subject The subject of the email
 * @param {String} html The content of the email
 */
function sendMail(to, subject, html) {
  const params = {
    from,
    to,
    subject,
    html,
  };

  // send emails only if configured to do so
  if (sendEmails) {
    transport.sendMail(params, (err, info) => {
      console.log({ err, info, subject });
    });
  }

  // this is only used for testing
  return params;
}

/**
 * A class for building and queuing emails to be sent later
 */
class EmailQueue {
  constructor(userRoles, globalProps) {
    this.emails = [];
    this.globalProps = globalProps;

    // use the roles passed in
    if (userRoles) {
      this.userRoles = Object.values(userRoles);

      // use the roles exported from User
    } else if (USER_ROLES) {
      this.userRoles = Object.values(USER_ROLES);

      // default to an empty array
    } else {
      this.userRoles = [];
    }
  }

  // direct access to the emails length
  get length() {
    return this.emails.length;
  }

  /**
   * Clears all emails out of the queue
   */
  flush = () => {
    this.emails = [];
  }

  /**
   * Parses a recipent parameter into an email address list
   * @param {Any} recipient If the recipient one of the system user roles, it will generate
   *   a list of all email addresses of users that have that role.  If it's just a string,
   *   we'll assume its an email address and return it. If it's an object, we'll parse the
   *   name and email out of that user.
   * @return {Object} Email address list and name of the user
   */
  parseRecipient = async (recipient) => {
    let firstName;
    let to = recipient;
    let z_number;
    // of the recipient is a user role
    if (this.userRoles.includes(recipient)) {
      const users = await User.findByRole(recipient);
      to = users.map((u) => u.email);

      // if the recipient is a user object
    } else if (typeof recipient === 'object') {
      let email;
      let name;

      // some recipients have nested user attributes
      if (recipient.user) {
        ({ email, name, z_number } = recipient.user);
      } else {
        ({ email, name, z_number } = recipient);
      }

      // if no email in the user, update the user info
      to = email || (await User.get(z_number))?.email;

      // trim the name to only the first name
      [firstName] = name.split(' ');
    }

    return { to, name: firstName, z_number };
  };

  /**
   * Builds an email from a template, builds a send function, and adds it to queue to
   * be called later
   * @param {Object} recipient A user object containing name, z_number, and possibly email
   * @param {String} role The role the user is filling on the given NCR
   * @param {Function} email An email builder function that takes props and
   *   returns an object with `subject` and `html` keys
   */
  push = async (recipient, emailBuilder, props) => {

    // parse the recipients
    const { to, name, z_number } = await this.parseRecipient(recipient);

    // build the email
    const { subject, html } = emailBuilder({
      name,
      z_number,
      ...this.globalProps,
      ...props,
    });

    // build the send function
    const send = () => sendMail(to, subject, html);

    // add the email to the queue
    this.emails.push(send);
  }

  /**
   * Send the notifications that are in the queue and flush the queue
   */
  sendAll = () => {
    this.emails.forEach((send) => send());
    this.flush();
  }
}

export default EmailQueue;
export { sendMail };
