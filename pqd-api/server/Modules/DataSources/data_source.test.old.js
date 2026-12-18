import { expect, it } from '@jest/globals';

import archibusDB from './archibus_db';
import projectDB from './project_db';

it('Should connect to the ProjectDB and get projects', async () => {
  const received = await projectDB.getProjects();

  const expected = {
    unique_id: expect.any(Number),
    pid: expect.any(Number),
    short_title: expect.any(String),
    status: expect.any(String),
  };

  expect(received[0]).toEqual(expected);
});
// test to see if it passes by pushing from me
it('Should have the same list of TAs in archibus as in our hardcoded list', async () => {
  const received = await archibusDB.getTAsFromOracle();
  const expected = await archibusDB.getTAs();

  expect(received).toEqual(expected);
});
