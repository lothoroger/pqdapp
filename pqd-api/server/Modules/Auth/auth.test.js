import {
  describe,
  it,
  jest,
  expect,
} from '@jest/globals';
import Auth from './auth.controller';

describe('Unit Tests', () => {
  describe('hasRoles()', () => {
    it('Should return True if the given user has at least one role specified in the list', (done) => {
      const user = { roles: ['hasRole'] };
      const received = Auth.hasRoles(user, ['hasRole', 'hasOtherRole']);
      expect(received).toEqual(true);
      done();
    });

    it('Should return False if the given user does not have at least one role specified in the list', (done) => {
      const user = { roles: ['hasRole'] };
      const received = Auth.hasRoles(user, ['hasNotRole']);
      expect(received).toEqual(false);
      done();
    });

    it('Should return False if the given user is not defined', (done) => {
      let user;
      const received = Auth.hasRoles(user, ['hasRole']);
      expect(received).toEqual(false);
      done();
    });

    it('Should return False if the given user is doesnt have any roles', (done) => {
      const user = {};
      const received = Auth.hasRoles(user, ['hasRole']);
      expect(received).toEqual(false);
      done();
    });
  });

  describe('userIsInData()', () => {
    const z_number = '999999';
    const false_z_number = '00000';
    const user = { z_number };
    const roles = ['testRole2', 'testRole'];

    it('Should return True if the Z# of the given user is found in a stand alone user role', () => {
      const data = { testRole: { z_number } };
      const received = Auth.userIsInData(user, data, roles);
      expect(received).toEqual(true);
    });

    it('Should return True if the Z# of the given user is found in a nested user role', () => {
      const data = { testRole: { user: { z_number } } };
      const received = Auth.userIsInData(user, data, roles);
      expect(received).toEqual(true);
    });

    it('Should return True if the Z# of the given user is found in a stand alone user role in the latest requal', () => {
      const data = {
        requals: [
          { testRole: { user: { z_number: false_z_number } } },
          { testRole: { user: { z_number } } },
        ],
      };
      const received = Auth.userIsInData(user, data, roles);
      expect(received).toEqual(true);
    });

    it('Should return False if the Z# of the given user is not found in a stand alone or nested user role', () => {
      const data = { testRole: { user: { z_number: false_z_number } } };
      const received = Auth.userIsInData(user, data, roles);
      expect(received).toEqual(false);
    });

    it('Should return True if the Z# of the given user is found in a nested user role in the latest requal', () => {
      const data = {
        requals: [
          { testRole: { user: { z_number: false_z_number } } },
          { testRole: { user: { z_number } } },
        ],
      };
      const received = Auth.userIsInData(user, data, roles);
      expect(received).toEqual(true);
    });

    it('Should return False if the Z# of the given user is not found in a stand alone nested user role in the latest requal', () => {
      const data = {
        requals: [
          { testRole: { user: { z_number } } },
          { testRole: { user: { z_number: false_z_number } } },
        ],
      };
      const received = Auth.userIsInData(user, data, roles);
      expect(received).toEqual(false);
    });
  });

  describe('userIsInPath()', () => {
    const z_number = '999999';
    const false_z_number = '00000';
    const user = { z_number };
    const roles = ['testRole2', 'testRole'];

    it('Should return True if the user matches a specified parameter in the path', () => {
      const params = { testRole: z_number };
      const received = Auth.userIsInPath(user, params, roles);
      expect(received).toEqual(true);
    });

    it('Should return False if the user does not match a specified parameter in the path', () => {
      const params = { testRole: false_z_number };
      const received = Auth.userIsInPath(user, params, roles);
      expect(received).toEqual(false);
    });
  });

  describe('permit()', () => {
    const z_number = '999999';
    const req = { user: { z_number, roles: ['testRole'] } };

    it('Should generate a middleware that calls next() if the user has the allowed roles', () => {
      const allowedRoles = ['testRole2', 'testRole'];
      const middleware = Auth.permit({ allowedRoles });
      const mockNext = jest.fn();

      middleware(req, null, mockNext);

      expect(mockNext.mock.calls.length).toBe(1);
    });

    it('Should generate a middleware that calls next() if the user z_number is in the path at the specified parameter', () => {
      const userInPath = ['test'];
      const middleware = Auth.permit({ userInPath });
      const mockNext = jest.fn();
      req.params = { test: z_number };

      middleware(req, null, mockNext);

      expect(mockNext.mock.calls.length).toBe(1);
    });

    it('Should generate a middleware that calls next() if the user z_number is in the data at the specified parameter', () => {
      const userInData = ['testRole'];
      const middleware = Auth.permit({ userInData });
      const mockNext = jest.fn();
      req.record = { testRole: { z_number } };

      middleware(req, null, mockNext);

      expect(mockNext.mock.calls.length).toBe(1);
    });

    it('Should generate a middleware that calls res.status(403) if the user is not otherwise permitted', () => {
      const middleware = Auth.permit({});
      const res = {
        status: jest.fn(),
        json: jest.fn(),
      };

      middleware(req, res, null);

      expect(res.status.mock.calls.length).toBe(1);
      expect(res.status.mock.calls[0][0]).toBe(403);
    });

    it('Should generate a middleware that calls res.json({ message: "Forbidden" }) if the user is not otherwise permitted', () => {
      const middleware = Auth.permit({});
      const res = {
        status: jest.fn(),
        json: jest.fn(),
      };

      middleware(req, res, null);

      expect(res.json.mock.calls.length).toBe(1);
      expect(res.json.mock.calls[0][0]).toEqual({ message: 'Forbidden' });
    });
  });
});
