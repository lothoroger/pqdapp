import 'regenerator-runtime/runtime.js'; // fixes 'regeneratorRuntime is not defined' errors on transformed stuff #annoyed
import { it, expect } from '@jest/globals';

import emailHTML from '../../Core/Emails/email_template';

import { tsmeApproved } from '../acceptanceplan.emails';

// test constants
const user = {
  z_number: 'test01',
  name: 'test username01',
  group: 'SAE-1',
};

/**
 * TODO: Delete after implementing new emails and tests. LEFT here as an example
 */
const { name } = user;
const id = 'ACC-2023-00001';
const emailProps = { id, name };

it('tsmeApproved should render without `undefined`', () => {
  const { subject, html } = tsmeApproved(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});
