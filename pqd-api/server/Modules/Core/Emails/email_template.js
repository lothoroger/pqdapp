/* eslint-disable max-len */
import React from 'react';
import {
  configStyleValidator,
  Box,
  Email,
  Item,
  Span,
  renderEmail,
} from 'react-html-email';

configStyleValidator({
  strict: false,
  warn: false,
});

const css = `
  .header {
    border-bottom: 1px solid black;
    font-weight: bold;
    padding-top: 16px;
    padding-bottom: 16px;
  }
  .ouo {
    padding-top: 16px;
    padding-bottom: 16px;
  }
  .p {
    padding-bottom: 8px;
  }
  .p_reject {
    padding-bottom: 8px;
    font-weight: bold;
  }
  .button {
    cursor: pointer;
  }
`.trim();

export default function EmailTemplate(props) {
  const {
    actionLink,
    sqaLink,
    sqas,
    flag,
    greeting,
    message,
    message1,
    message2,
    message3,
    message4,
    message5,
    message6,
    rejectionReason,
    name,
  } = props;

  return renderEmail(
    <Email title='PQD System Notification' headCSS={css} style={{ width: '100%' }}>
      <Box className='body'>
        <Item className='header'>
          <Span fontSize={20} color='#000F7E'>
            PQD System Notification
          </Span>
        </Item>
        <Item className='p'>
          {greeting || `Hello ${name}`}
        </Item>
        <Item className='p'>
          {message}<br />
          {(message1) && (
            <>
              <br />{message1}<br /><br />
              {message2}<br />
              {(sqas) && (
                <>
                  <br /><Item className='p'>
                    The <a href={sqaLink} target='_blank' rel='noreferrer' className='button'>Software Quality Assurance (SQA)</a> webpage provides templates to expedite development of your software quality program documents to ensure compliance with P1040 requirements.
                    Template packages are tailored to specific software kinds and categories. Each package contains the corresponding document templates, accompanying forms, and an
                    instruction guide for editing and implementing the included SQA program files.
                  </Item>
                </>
              )}

              {(sqas) && (
                <>
                  <Item className='p'>
                    As an alternative approach, you may request a Data Collection file from p1040@lanl.gov that upon completion the SQA team will merge into corresponding templates to save you time editing those documents for your software.
                    Other resources are also available on the <a href={sqaLink} target='_blank' rel='noreferrer' className='button'>Software Quality Assurance (SQA)</a> webpage.<br />
                  </Item>
                </>
              )}
              {message3 && (
                <>
                  <br />{message3}<br />
                </>
              )}
              {message4 && (
                <>
                  <br />{message4}<br />
                </>
              )}
              <br />{message5}<br />
              {message6}
            </>
          )}
        </Item>
        <Item className='p_reject'>
          {rejectionReason}
        </Item>
        { // (!message5 && message4 !== '1') && (
          (!message5 && !flag) && (
            <>
              <Item className='p'>
                Click the link below to access the record.
              </Item>
              <Item className='p' style={{ paddingTop: '8px' }}>
                <a href={actionLink} target='_blank' rel='noreferrer' className='button'>{actionLink}</a>
              </Item>
            </>
          )}
      </Box>
    </Email >,
  );
}
