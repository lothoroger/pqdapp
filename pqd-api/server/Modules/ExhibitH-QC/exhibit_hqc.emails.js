import emailHTML from '../Core/Emails/email_template';
import config from '../../../config/config';

/**
 * THESE are left here as an example, but we will need new email functions
 */

// generates the display ID for emails and links
function getDisplayId(id) {
  return `${id}`;
}

// /**
//  * The Email a P-QSME gets when they are required to review a new Entry
//  */
// export function pqsmeActionRequired(props) {
//   const { int_id } = props;

//   return {
//     subject: `P-QSME Action Required: ${getDisplayId(int_id)}`,
//     html: emailHTML({
//       greeting: 'Greetings,',
//       actionLink: `${config.url}/app/entries/form/${int_id}`,
//       message: 'A new PQD determination has been submitted. Please follow the link to review.',
//       ...props,
//     }),
//   };
// }

// /**
//  * P-QSME gets when an entry was by a P-TSME updated from a rejected Entry
//  */
export function tsmeResubmit(props) {
  const { id } = props;

  return {
    subject: `P-TSME Re-submit Entry: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/entries/form/${id}`,
      message: `Entry ${getDisplayId(id)} has been updated and re-submitted for your Approval. Please follow the link to review.`,
      ...props,
    }),
  };
}

// /**
//  * The Email a P-TSME gets when an entry they have submitted is approved
//  */
export function tsmeApproved(props) {
  const { id } = props;

  return {
    subject: `Approved: ${getDisplayId(id)}`,
    html: emailHTML({
      actionLink: `${config.url}/app/entries/${id}`,
      message: 'A P-QSME has reviewed and approved your Exibit H determination.',
      ...props,
    }),
  };
}

// /**
//  * The Email a P-TSME gets when a P-QSME returns a PQD
//  */
export function tsmeReturned(props) {
  const { id } = props;

  return {
    subject: `Returned: ${getDisplayId(id)}`,
    html: emailHTML({
      actionLink: `${config.url}/app/entries/form/${id}`,
      message: 'A P-QSME has reviewed your Exbitit H determination and returned with comment(s).' +
        ' You must address these comments and resubmit the determination for P-QSME review and approval.',
      ...props,
    }),
  };
}
