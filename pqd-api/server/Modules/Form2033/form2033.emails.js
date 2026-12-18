import React from 'react';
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
//  * The Email a Software Owner gets when they initiate new Form 2033
//  */
export function softwareOwnerSubmitted(props) {
  const { id } = props;

  return {
    subject: `Form 2033 Submitted: ${getDisplayId(id)}`,
    html: emailHTML({
      actionLink: `${config.url}/app/form2033/record/${id}`,
      greeting: 'Greetings,',
      message: 'Your Form 2033, Software Grade Determination, has been successfully submitted. You will be notified once review and approval of the form is complete.',
      ...props,
    }),
  };
}

// /**
//  * The Email a SO gets when they are required to approve a new Form 2033
//  */

export function softwareOwnerActionRequired(props) {
  const { id, software_name } = props;

  return {
    subject: `Form 2033 Software Owner Action Required: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message: `You have been identified as the Software Owner (SO) for ${software_name}, documented in ${id}. This Form 2033 record requires review and approval for completion. Please follow the link below to access the record, review its contents, and complete the review at the bottom of the form.`,
      ...props,
    }),
  };
}

// /**
//  * The Email a Software Owner gets when their non-LTCC Form 2033 is rejected by RLM
//  */
export function softwareOwnerRejectedByRLM(props) {
  const { id, rlm, softwareowner } = props;
  let { name } = softwareowner.user;
  name = name.split(' ')[0];
  props = { ...props, name };
  return {
    subject: `Form 2033 Rejected: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message:
        'Your Form 2033 has been rejected by the Responsible Line Manager. Please review the feedback provided below:',
      rejectionReason: rlm.invalid_reason,
      ...props,
    }),
  };
}

// /**
//  * The Email a Software Owner gets when their non-LTCC Form 2033 is rejected by DA
//  */
export function softwareOwnerRejectedByULDA(props) {
  const { id, ulda, softwareowner } = props;
  let { name } = softwareowner.user;
  name = name.split(' ')[0];
  props = { ...props, name };
  return {
    subject: `Form 2033 Rejected: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message:
        'Your Form 2033 has been rejected by the Design Authority. Please review the feedback provided below:',
      rejectionReason: ulda.invalid_reason,
      ...props,
    }),
  };
}

// /**
//  * The Email a Software Owner gets when their non-LTCC Form 2033 is rejected by SME
//  */
export function softwareOwnerRejectedBySME(props) {
  const { id, sme, softwareowner } = props;
  let { name } = softwareowner.user;
  name = name.split(' ')[0];
  props = { ...props, name };

  return {
    subject: `Form 2033 Rejected: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message:
        'Your Form 2033 has been rejected by an SQA SME. Please review the feedback provided below:',
      rejectionReason: sme.invalid_reason,
      ...props,
    }),
  };
}

// /**
//  * The Email a RLM gets when they are required to review a new Form 2033
//  */
export function rlmActionRequired(props) {
  const { id, software_name } = props;

  return {
    subject: `Form 2033 RLM Action Required: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message: `You have been identified as the Responsible Line Manager (RLM) for ${software_name}, documented in ${id}. This Form 2033 record requires review and approval for completion. Please follow the link below to access the record, review its contents, and complete the review at the bottom of the form.`,
      ...props,
    }),
  };
}

// /**
//  * The Email a RLM gets when they are required to review a new Form 2033
//  */
export function uldaActionRequired(props) {
  const { id, software_name } = props;

  return {
    subject: `Form 2033 DA Action Required: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message: `You have been identified as the Design Authority (DA) for ${software_name}, documented in ${id}. This Form 2033 record requires review and approval for completion. Please follow the link below to access the record, review its contents, and complete the review at the bottom of the form.`,
      ...props,
    }),
  };
}

// /**
//  * The Email a SME gets when they are required to review a RLM reviewed and approved Form 2033
//  */
export function smeAllNotification(props) {
  const { id, software_name, softwareowner } = props;

  return {
    subject: `Form 2033 SME Action Required: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message1: `A Form 2033, ${getDisplayId(id)}, for ${software_name} has been submitted by ${softwareowner.user.name} and requires SQA review and approval.`,
      message2: 'Please follow the link below to access the record, review its contents, and complete the review at the bottom of the form.',
      ...props,
    }),
  };
}

export function softwareOwnerCompletedLTCC(props) {
  const { id, software_name, rfp } = props;
  let parag1, parag2, parag3, parag4, parag8;
  parag1 = `Thank you for submitting and completing the Software Grade Determination for ${software_name}.`;
  parag2 = 'Your software has been graded as P1040, LTCC software and logged in the Form 2033 Graded Software Inventory.';
  parag3 = 'As LTCC Software, please ensure you are following all specified requirements for LTCC Software in accordance with P1040.';
  parag4 = 'Please contact the IQPA-SQA Team at p1040@lanl.gov if you have any questions regarding the requirements for LTCC software.';
  parag8 = `You may access your form at any time to update basic software information, adjust grading criteria, or provide documentation of software grading at ${config.url}/app/form2033/${id}.`;

  if (rfp === 'Yes') {
    parag1 = `Thank you for submitting an RFP Ready Software Grade for ${software_name}.`;
    parag2 = 'Your software has been provisionally graded as P1040, LTCC software and designated as for RFP Purposes only in the Form 2033 Graded Software Inventory.';
    parag3 = 'Please ensure that once the RFP is complete and specifics regarding the name, purpose, and other software information has been finalized that you update and complete the software grading process.';
    parag4 = 'Please contact the IQPA-SQA Team at p1040@lanl.gov if you have any questions regarding the expected use for RFP Software Grade Determinations and the path forward once additional software information has been determined.';
    parag8 = `You may access your form at any time to complete the software grading process and remove the RFP status from your form at ${config.url}/app/form2033/${id}.`;
  }
  return {
    subject: `Form 2033 Completed: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/print/${id}`,
      ltcc: true,
      sqaLink: '',
      sqas: '',
      flag: 1,
      message: `${parag1}`,
      message1: `${parag2}`,
      message2: `${parag3}`,
      message3: `${parag4}`,
      message4: `${parag8}`,
      message5: '',
      message6: '',
      ...props,
    }),
  };
}

// /**
//  * The Email a Software Owner gets when a RLM and a SME have both reviewed and approved the Form 2033 for completion
//  */

export function softwareOwnerCompleted(props) {
  const { id, sme, rlm } = props;

  return {
    subject: `Form 2033 Completed: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/print/${id}`,
      message: `Form 2033 ${getDisplayId(id)} determination has been reviewed and approved by SQA SME: ${sme.user.name} and RLM: ${rlm.user.name} and is now complete.`,
      ...props,
    }),
  };
}

export function SOandRLMCompleted(props) {
  const { id, software_name, software_type, not_ltcc, srl, rfp } = props;
  const sqaactionLink = 'https://int.lanl.gov/org/ddops/aldeshq/quality-performance-assurance/institutional-quality/quality-program-support/software-quality/index.shtml';
  const sd = not_ltcc?.software_designation;
  let sqas,
    safety,
    softwaregrading,
    srlg,
    parag1,
    parag2,
    parag3,
    parag4,
    parag6,
    parag7,
    parag8,
    esmml,
    ssc;
  srl === 'No SRL' ? (srlg = 'No SRL') : (srlg = `SRL ${srl}`);
  not_ltcc?.sqa === 'STD_342' ? (sqas = 'ESM C21') : (sqas = 'P1040');
  softwaregrading = `${sqas}, ${software_type}, ${sd}, ${srlg}`;
  parag6 = `Please ensure that during development and implementation of your Software Quality Assurance Program that all additional requirements regarding safety software, including specifying 
  safety related requirements and design activities, are considered while performing SQA activities.`;
  safety = 'safety';
  if (software_type === 'RS' || software_type === 'CC') {
    safety = '';
    parag6 = '';
  }
  parag1 = `Thank you for submitting and completing the Software Grade Determination for ${software_name}.`;
  parag2 = `Your software has been graded as ${softwaregrading} software and logged in the Form 2033 Graded Software Inventory.`;
  parag3 = `As P1040 managed ${safety} software, if your software is new or does not have an existing Software Quality Management Plan or Program, the next step is to develop 
 the required SQA documentation to manage and control this software in accordance with P1040.`;
  parag4 = '';
  parag7 = 'The IQPA-SQA Team at p1040@lanl.gov is always available to assist you and your team with the development of your P1040 SQA program.';
  parag8 = `You may access your form at any time to update basic software information, adjust grading criteria, or provide documentation of software grading at ${config.url}/app/form2033/${id}.`;

  if (rfp === 'Yes') {
    if (sqas === 'ESM C21') {
      esmml = not_ltcc?.esm_management_level;
      ssc = not_ltcc?.esm_ssc_status;
      softwaregrading = `${sqas}, ${esmml}, ${sd}, ${ssc}`;
    }
    parag1 = `Thank you for submitting an RFP Ready Software Grade Determination for ${software_name}.`;
    parag2 = `Your software has been provisionally graded as ${softwaregrading} software and designated as for RFP Purposes only in the Form 2033 Graded Software Inventory.`;
    parag3 = 'Please ensure that once the RFP is complete and specifics regarding the name, purpose, and other software information has been finalized that you update and complete the software grading process.';
    parag4 = 'Please contact the IQPA-SQA Team at p1040@lanl.gov if you have any questions regarding the expected use for RFP Software Grade Determinations and the path forward once additional software information has been determined.';
    parag8 = `You may access your form at any time to complete the software grading process and remove the RFP status from your form at ${config.url}/app/form2033/${id}.`;
    return {
      subject: `Form 2033 Completed: ${getDisplayId(id)}`,
      html: emailHTML({
        greeting: 'Greetings,',
        actionLink: `${config.url}/app/form2033/print/${id}`,
        ltcc: true,
        flag: 1,
        message: `${parag1}`,
        message1: `${parag2}`,
        message2: `${parag3}`,
        message3: `${parag4}`,
        message4: `${parag8}`,
        ...props,
      }),
    };
  }

  if (not_ltcc?.sqa === 'P1040' && rfp !== 'Yes') {
    return {
      subject: `Form 2033 Completed: ${getDisplayId(id)}`,
      html: emailHTML({
        greeting: 'Greetings,',
        actionLink: `${config.url}/app/form2033/print/${id}`,
        sqaLink: 'https://int.lanl.gov/org/ddops/aldeshq/quality-performance-assurance/institutional-quality/quality-program-support/software-quality/index.shtml',
        sqas,
        flag: 1,
        message: `${parag1}`,
        message1: `${parag2}`,
        message2: `${parag3}`,
        message3: `${parag6}`,
        message4: `${parag7}`,
        message5: `${parag8}`,
        ...props,
      }),
    };
  }

  if (not_ltcc?.sqa === 'STD_342' && rfp !== 'Yes') {
    esmml = not_ltcc?.esm_management_level;
    ssc = not_ltcc?.esm_ssc_status;
    softwaregrading = `${sqas}, ${esmml}, ${sd}, ${ssc}`;
    parag2 = `Your software has been graded as ${softwaregrading} software and logged in the Form 2033 Graded Software Inventory.`;
    return {
      subject: `Form 2033 Completed: ${getDisplayId(id)}`,
      html: emailHTML({
        greeting: 'Greetings,',
        actionLink: `${config.url}/app/form2033/print/${id}`,
        sqalink: sqaactionLink,
        flag: 1,
        message: `${parag1}`,
        message1: `${parag2}`,
        message2: 'As ESM, Chapter 21 managed software, this software will be managed and controlled under STD-342-100, Engineering Standards Manual, Chapter 21-Software requirements.',
        message3: 'Please review and implement ESM Chapter 21 as necessary for your software.',
        message4: 'For software newly implementing Chapter 21, the next step is to complete a software data sheet (SWDS). You may forward completed documents for review or any questions you have to the IQPA-SQA Team at p1040@lanl.gov.',
        message5: `${parag8}`,
        ...props,
      }),
    };
  }
}

/**
 * ============== AUTOMATED JOBS EMAILS =================
 */

/* Email sends to SO and RLM when a Pending state record has not been actioned after 14 days */
export function userPendingCompletionEmail(props) {
  const { id, software_name, softwareowner } = props;
  const parag1 = `This is a reminder that the software grading for ${software_name}, documented in ${id}, has not yet been completed and is not a finalized record.`;
  const parag2 = `This form is currently assigned to ${softwareowner.user.name} for completion, and must be submitted, reviewed, and approved to be completed.`;
  const parag3 = 'If you require assistance with completing the record,  or if its creation was in error, please contact p1040@lanl.gov.';
  return {
    subject: `Form 2033 Pending Completion Reminder: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message: `${parag1}`,
      message1: `${parag2}`,
      message2: `${parag3}`,
      ...props,
    }),
  };
}

/* Email sends to SO and RLM when a Pending state record has not been actioned after 14 days and unassigned */
export function userUpdatePendingCompletionEmail(props) {
  const { id, software_name, softwareowner } = props;
  props = { ...props };

  const parag1 = `This is a reminder that the software grading for ${software_name}, documented in ${id}, has not been submitted for review and has pending changes.`;
  const parag2 = `This form is currently assigned to ${softwareowner.user.name} for completion. Please update and submit the record at your earliest convenience.`;
  const parag3 = 'If you require assistance with updating the record, please contact p1040@lanl.gov.';

  return {
    subject: `Form 2033 Update Pending Completion: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message: `${parag1}`,
      message1: `${parag2}`,
      message2: `${parag3}`,
      ...props,
    }),
  };
}

/* Email sends to SO and RLM when a Pending state record has not been actioned after 7 days from the Reviewing date */
export function userReviewRequiredEmail(props) {
  const { id, software_name, softwareowner, rlm, ulda, ulda_type, status } = props;
  let reviewer, role;
  props = { ...props };

  if (status === 'RLM Reviewing') {
    reviewer = rlm?.user.name;
    role = 'SRLM';
  } else if (status === 'DA Reviewing') {
    reviewer = ulda?.user?.name;
    role = ulda_type;
  } else if (status === 'Pending') {
    reviewer = softwareowner.user.name;
    role = 'Software Owner';

  }

  const parag1 = `This is a reminder that the software grading for ${software_name}, documented in ${id}, requires review and approval for completion.`;
  const parag2 = `This form is currently awaiting review by ${reviewer}, the ${role} for ${id}.`;
  const parag3 = 'Please follow the link below to access the record, review its contents, and complete the review at the bottom of the form.';
  const parag4 = 'If you require assistance with completing the record, please contact p1040@lanl.gov.';

  return {
    subject: `Form 2033 Review Required Reminder: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message: `${parag1}`,
      message1: `${parag2}`,
      message2: `${parag3}`,
      message3: `${parag4}`,
      ...props,

    }),
  };
}

/* Email #5 sends to SO  on RFP Reviewing status record has not been actioned after 7 days from the Reviewing date */
export function userRFPupdateEmail(props) {
  const { id, software_name } = props;
  props = { ...props };

  const parag1 = `This is a reminder that the software grading for ${software_name}, documented in ${id},  was designated for RFP purposes only.`;
  const parag2 = 'If the specific software and uses have been determined, please update the record with this updated information, remove the RFP option from the form, and submit the record for review and approval.';
  const parag3 = 'If the RFP is still outstanding, please contact p1040@lanl.gov with acknowledgement of this notification.';

  return {
    subject: `Form 2033 RFP Update Reminder: ${getDisplayId(id)}`,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id}`,
      message: `${parag1}`,
      message1: `${parag2}`,
      message2: `${parag3}`,
      ...props,
    }),
  };
}

// eslint-disable-next-line max-len
/* Email #6 sends to SO, RLM on Safety Software status record has not been actioned after 7 days from the Reviewing date */
export function userSafetySoftwareEmail(props) {
  const { id, softwareowner, software_name } = props;
  props = { ...props };

  const parag1 = 'For Safety Software, we request all Software Owners to periodically review their software grade records for correctness and accuracy to maintain compliance with DOE O 414.1 requirements.';
  const parag2 = `${softwareowner.user.name} is the currently assigned Software Owner for ${software_name}, documented in ${id}.`;
  const parag3 = `To complete a review of the software, ${softwareowner.user.name} must access the link provided, click the ‘Edit’ button in the top right of the form, review and adjust any information as needed, then submit the form.`;

  return {
    subject: `Form 2033 Safety Software Review Required:  ${getDisplayId(id)} `,
    html: emailHTML({
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/record/${id} `,
      message: `${parag1} `,
      message1: `${parag2} `,
      message2: `${parag3} `,
      ...props,

    }),
  };
}

/**
 * A notification to stakeholders that the scheduled jobs have failed
 */
export function scheduledJobsFailed({ error }) {
  return {
    subject: 'ERROR: Form2033 Software Owner Email Reminder Failed',
    html: 'Form2033 Software Owner Email Reminder failed with the following:\n ' + error,
  };
}


export function retiredCompleted(props) {
  const { id, software_name } = props;
  let parag1, parag2, parag3, parag4, parag8;
  parag1 = `Thank you for submitting and completing the Software Grade Determination for ${software_name}.`;
  parag2 = `Your software, ${software_name}, has been designated as Retired in the Form 2033 Graded Software Inventory (GSI).`;
  // JSX (not HTML strings) so React renders the line break and list instead of escaping the tags
  parag3 = (
    <>
      Please ensure that any software quality requirements pertaining to the retirement of this software have been implemented.<br />
      Software retirement typically consists of:
    </>
  );
  parag4 = (
    <ul>
      <li>Notifying software users that software will be retired.</li>
      <li>Uninstalling the software or otherwise preventing it from ongoing or future use.</li>
      <li>Terminating applicable software support subcontracts, agreements, and/or licenses.</li>
      <li>Exporting the software data into an archived format and retaining it as a quality record.</li>
      <li>Submitting software retirement documentation as a quality record.</li>
    </ul>
  );
  parag8 = 'If this software was retired in error, or if you have any questions regarding the software retirement process, please contact the IQPA-IQ SQA Team at p1040@lanl.gov for assistance.';
  
  return {
    subject: `Form 2033 Software Retired: ${getDisplayId(id)}`,
    html: emailHTML({
      ...props,
      greeting: 'Greetings,',
      actionLink: `${config.url}/app/form2033/print/${id}`,
      ltcc: true,
      sqaLink: '',
      sqas: '',
      flag: 1,
      message: `${parag1}`,
      message1: `${parag2}`,
      message2: parag3,
      message3: parag4,
      message4: `${parag8}`,
      message5: '',
      message6: '',
    }),
  };
}