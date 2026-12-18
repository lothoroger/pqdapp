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
//  * P-QSME gets when an entry was by a P-TSME updated from a rejected Entry
//  */
// export function tsmeResubmit(props) {
//   const { id } = props;

//   return {
//     subject: `P-TSME Re-submit Entry: ${getDisplayId(id)}`,
//     html: emailHTML({
//       greeting: 'Greetings,',
//       actionLink: `${config.url}/app/exhibit-h/form/${id}`,
//       message: `Exhibit H ${getDisplayId(id)} has been updated and re-submitted for your Approval. Please follow the link to review.`,
//       ...props,
//     }),
//   };
// }

// /**
//  * The Email a P-TSME gets when an entry they have submitted is approved
//  */
export function tsmeApproved(props) {
  const { id } = props;

  return {
    subject: `Approved Acceptance Plan: ${getDisplayId(id)}`,
    html: emailHTML({
      actionLink: `${config.url}/app/acceptanceplan/form/${id}`,
      message: 'Acceptance plan determination has been successfully submitted',
      ...props,
    }),
  };
}