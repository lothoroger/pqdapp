import 'regenerator-runtime/runtime.js';
import { describe, it, expect } from '@jest/globals';

import config from '../../../../config/config';
import { retiredCompleted } from '../form2033.emails';

const id = 'F2033-2024-00001';
const software_name = 'Test Software 1.0';

const baseProps = {
  id,
  software_name,
  softwareowner: { user: { z_number: 'test01', name: 'test username01', group: 'SAE-1' } },
};

// React escapes apostrophes etc. when rendering; decode so assertions read naturally
const decode = (s) => s
  .replace(/&#x27;/g, "'")
  .replace(/&quot;/g, '"')
  .replace(/&amp;/g, '&');

const render = (props = baseProps) => {
  const { subject, html } = retiredCompleted(props);
  return { subject, html: decode(html) };
};

describe('retiredCompleted', () => {
  it('returns an object with subject and html strings', () => {
    const result = retiredCompleted(baseProps);
    expect(typeof result.subject).toBe('string');
    expect(typeof result.html).toBe('string');
  });

  it('builds the subject from the form id', () => {
    const { subject } = render();
    expect(subject).toBe(`Form 2033 Software Retired: ${id}`);
  });

  it('does not contain `undefined` in subject or html', () => {
    const { subject, html } = render();
    expect(subject).not.toMatch(/undefined/);
    expect(html).not.toMatch(/undefined/);
  });

  it('includes the greeting', () => {
    expect(render().html).toContain('Greetings,');
  });

  it('includes the software name in the thank-you and retired paragraphs', () => {
    const { html } = render();
    expect(html).toContain(
      `Thank you for submitting and completing the Software Grade Determination for ${software_name}.`,
    );
    expect(html).toContain(
      `Your software, ${software_name}, has been designated as Retired in the Form 2033 Graded Software Inventory (GSI).`,
    );
  });

  it('renders the retirement instructions with a real line break (not escaped HTML)', () => {
    const { html } = render();
    expect(html).toContain('Please ensure that any software quality requirements pertaining to the retirement of this software have been implemented.');
    expect(html).toContain('Software retirement typically consists of:');
    expect(html).toMatch(/have been implemented\.<br\/?>/);
    expect(html).not.toContain('&lt;br');
  });

  it('renders the retirement steps as an HTML list', () => {
    const { html } = render();
    const items = [
      'Notifying software users that software will be retired.',
      'Uninstalling the software or otherwise preventing it from ongoing or future use.',
      'Terminating applicable software support subcontracts, agreements, and/or licenses.',
      'Exporting the software data into an archived format and retaining it as a quality record.',
      'Submitting software retirement documentation as a quality record.',
    ];
    expect(html).toMatch(/<ul>/);
    expect((html.match(/<li>/g) || []).length).toBe(items.length);
    items.forEach((item) => expect(html).toContain(`<li>${item}</li>`));
    expect(html).not.toContain('&lt;ul');
    expect(html).not.toContain('&lt;li');
  });

  it('includes the contact paragraph', () => {
    expect(render().html).toContain(
      'If this software was retired in error, or if you have any questions regarding the software retirement process, please contact the IQPA-IQ SQA Team at p1040@lanl.gov for assistance.',
    );
  });

  it('does not render the record action link (flag is set)', () => {
    const { html } = render();
    expect(html).not.toContain('Click the link below to access the record.');
    expect(html).not.toContain(`${config.url}/app/form2033/print/${id}`);
  });

  it('does not render the SQA template sections (sqas is empty)', () => {
    const { html } = render();
    expect(html).not.toContain('Software Quality Assurance (SQA)');
  });

  it('reflects different ids and software names', () => {
    const { subject, html } = render({ ...baseProps, id: 'F2033-2025-00042', software_name: 'Other App' });
    expect(subject).toBe('Form 2033 Software Retired: F2033-2025-00042');
    expect(html).toContain('Thank you for submitting and completing the Software Grade Determination for Other App.');
    expect(html).not.toContain(software_name);
  });

  it('does not let caller props overwrite the fixed email content', () => {
    const { html } = render({
      ...baseProps,
      greeting: 'Hello Team,',
      message: 'overridden message',
      message1: 'overridden message1',
      flag: 0,
    });
    expect(html).toContain('Greetings,');
    expect(html).not.toContain('Hello Team,');
    expect(html).not.toContain('overridden');
    expect(html).toContain(`Thank you for submitting and completing the Software Grade Determination for ${software_name}.`);
    expect(html).not.toContain('Click the link below to access the record.');
  });
});
