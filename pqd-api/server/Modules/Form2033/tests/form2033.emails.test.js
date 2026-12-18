import 'regenerator-runtime/runtime.js'; // fixes 'regeneratorRuntime is not defined' errors on transformed stuff #annoyed
import { it, expect } from '@jest/globals';

import {
  rlmActionRequired,
  SOandRLMCompleted,
  retiredCompleted,
  smeAllNotification,
  softwareOwnerActionRequired,
  softwareOwnerCompletedLTCC,
  softwareOwnerRejectedByRLM,
  softwareOwnerRejectedBySME,
  softwareOwnerRejectedByULDA,
  softwareOwnerSubmitted,
  uldaActionRequired,
  userReviewRequiredEmail,
  userPendingCompletionEmail
} from '../form2033.emails';

// import { userReviewActionEmail, userPendingCompletionActionEmail } from '../userform2033.emails'
// test constants
const softwareowner = {
  user: {
    z_number: 'test01',
    name: 'test username01',
    group: 'SAE-1',
  },
};

const rlm = {
  user: {
    z_number: '112428',
    name: 'Rogelio Anaya',
    group: 'SAE-1',
  },
};

const ulda = {
  user: {
    z_number: '336536',
    name: 'Rogelio Lotho',
    group: 'SAE-1',
  },
};

const sme = {
  user: {
    z_number: 'test01',
    name: 'test username01',
    group: 'SAE-1',
  },
};

const user = {
  z_number: 'test01',
  name: 'test username01',
  group: 'SAE-1',
};

const id = 'F2033-2024-00001';
const { name } = softwareowner.user;

const rfp = 'Yes';
const message1 = '';
const message2 = '';
const message3 = '';
const message4 = '';
const message5 = '';
const message6 = '';
const ltcc = true;
const sqaLink = '';
const sqas = '';
const sd = '';
const softwaregrading = '';
const srlg = '';
const sqaactionLink = '';
const parag1 = '';
const parag2 = '';
const parag3 = '';
const parag4 = '';
const parag5 = '';
const parag6 = '';
const parag7 = '';
const parag8 = '';
const esmml = '';
const software_name = '';
const ssc = '';

const emailProps = {
  id,
  name,
  rlm,
  sme,
  user,
  softwareowner,
  ulda,
  rfp,
  message1,
  message2,
  message3,
  message4,
  message5,
  message6,
  ltcc,
  sqaLink,
  sqas,
  sd,
  softwaregrading,
  srlg,
  sqaactionLink,
  parag1,
  parag2,
  parag3,
  parag4,
  parag5,
  parag6,
  parag7,
  parag8,
  esmml,
  ssc,
  software_name,
};

it('softwareOwnerActionRequired email should send  without `undefined`', () => {
  const { subject, html } = softwareOwnerActionRequired(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('softwareOwnerSubmitted email should send  without `undefined`', () => {
  const { subject, html } = softwareOwnerSubmitted(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('rlmActionRequired email should send  without `undefined`', () => {
  const { subject, html } = rlmActionRequired(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('uldaActionRequired email should send  without `undefined`', () => {
  const { subject, html } = uldaActionRequired(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('smeAllNotification email should send  without `undefined`', () => {
  const { subject, html } = smeAllNotification(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('softwareOwnerCompletedLTCC email should send  without `undefined`', () => {
  const { subject, html } = softwareOwnerCompletedLTCC(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('SOandRLMCompleted email should send  without `undefined`', () => {
  const { subject, html } = SOandRLMCompleted(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('Retired Completed email should send  without `undefined`', () => {
  const { subject, html } = retiredCompleted(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});


it('softwareOwnerRejectedByRLM email should send  without `undefined`', () => {
  const { subject, html } = softwareOwnerRejectedByRLM(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('softwareOwnerRejectedByULDA email should send  without `undefined`', () => {
  const { subject, html } = softwareOwnerRejectedByULDA(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('softwareOwnerRejectedBySME email should send  without `undefined`', () => {
  const { subject, html } = softwareOwnerRejectedBySME(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('userPendingCompletionActionEmail should render when status is Pending, __v=0, review date, isComplete, modulo of 14 ', () => {
  const { subject, html } = userPendingCompletionEmail(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});

it('userReviewActionEmail should render when status is RLM Review, DA Review, Pending !isComplete, __v=0, review date, modulo of 14', () => {
  const { subject, html } = userReviewRequiredEmail(emailProps);
  expect(subject).not.toMatch(/.*undefined.*/);
  expect(html).not.toMatch(/.*undefined.*/);
});
