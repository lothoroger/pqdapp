import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from '@jest/globals';
import Fs from 'fs';
import FileFactory from 'express-fileupload/lib/fileFactory';

import config from '../../../../config/config';
import Files from './file.model';

const { basePath } = config;
const testDir = `${basePath}/test1`;
const testPath = `${testDir}/test2.txt`;

// create a test file using the express middleware library that will make
// files in the application (size is: 9 B)
const testFile = FileFactory({
  name: 'test1',
  buffer: Buffer.from('test file'),
});

afterAll(async () => {
  await Files.removeDir(testDir);
});

describe('File Operations', () => {
  it('Should create a directory if it does not exist', async () => {
    Files.ensureDirectoryExistence(testPath);
    expect(Fs.existsSync(testDir)).toEqual(true);
  });

  it('Should write a file to the specified path', async () => {
    await Files.writeFile(testFile, testPath);
    expect(Fs.existsSync(testPath)).toEqual(true);
  });

  it('Should delete a single file', async () => {
    const filename = `${testDir}/deleteThis.txt`;
    await Files.writeFile(testFile, filename);

    await Files.deleteFile(filename);

    expect(Fs.existsSync(filename)).toEqual(false);
  });

  it('Should delete the directory and all its contents', async () => {
    await Files.removeDir(testDir);
    expect(Fs.existsSync(testDir)).toEqual(false);
  });
});

describe('Model Functions', () => {
  beforeAll(async () => {
    await Files.writeFile(testFile, `${testDir}/test1.txt`);
    await Files.writeFile(testFile, `${testDir}/test2.txt`);
  });

  it('Should retrieve a list of files from a directory', async () => {
    const received = await Files.get(testDir);
    const expected = [{
      name: 'test1.txt',
      created: expect.any(String),
      size: '9 B',
    }, {
      name: 'test2.txt',
      created: expect.any(String),
      size: '9 B',
    }];

    expect(received).toEqual(expected);
  });

  it('Should return an empty list if the directory does not exist', async () => {
    const received = await Files.get('laskdfj');
    expect(received).toEqual([]);
  });

  it('Should save a file to the server', async () => {
    await Files.save(testFile, testDir);
    expect(Fs.existsSync(`${testDir}/${testFile.name}`)).toEqual(true);
  });

  it('Should save multiple files to the server', async () => {
    const testFile2 = { ...testFile, name: 'test2' };
    const testFile3 = { ...testFile, name: 'test3' };
    const files = [testFile2, testFile3];

    await Files.save(files, testDir);

    expect(Fs.existsSync(`${testDir}/test2`)).toEqual(true);
    expect(Fs.existsSync(`${testDir}/test3`)).toEqual(true);
  });

  it('Should throw an error if no files given', async () => {
    try {
      await Files.save(null, testDir);
    } catch (error) {
      expect(error).toEqual(new Error('No Files Sent'));
    }
  });
});
