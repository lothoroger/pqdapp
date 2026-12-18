import { afterAll, expect, it } from '@jest/globals';
import request from 'supertest';
import app from '../index';
import db from '../config/database';

const appReq = request(app);

afterAll(async () => {
  await db.close(true);
});

it('Should return "OK"', async () => {
  const res = await appReq.get('/api/health-check');
  expect(res.status).toEqual(200);
  expect(res.text).toEqual('OK');
});
