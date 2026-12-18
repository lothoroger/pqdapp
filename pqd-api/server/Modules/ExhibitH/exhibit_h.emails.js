import emailHTML from '../Core/Emails/email_template';
import config from '../../../config/config';

// generates the display ID for emails and links
function getDisplayId(id) {
  return `${id}`;
}

// /**
//  * The Email a P-TSME gets when an entry they have submitted is approved
//  */
export function tsmeApproved(props) {
  const { id } = props;

  return {
    subject: `Approved: ${getDisplayId(id)}`,
    html: emailHTML({
      actionLink: `${config.url}/app/exhibit-h/${id}`,
      message: 'Exhibit H determination has been successfully submitted',
      ...props,
    }),
  };
}