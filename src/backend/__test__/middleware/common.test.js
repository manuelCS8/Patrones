const { setupMiddleware, errorHandler, notFoundHandler } = require('../../middleware/common');

describe('middleware/common', () => {
  describe('setupMiddleware', () => {
    it('should register middleware on the app', () => {
      const uses = [];
      const app = { use: (fn) => uses.push(fn) };
      setupMiddleware(app);
      // cors, json, logging
      expect(uses.length).toBe(3);
    });
  });

  describe('errorHandler', () => {
    it('should respond with 500 and error details', () => {
      const res = { statusCode: null, body: null };
      res.status = (c) => { res.statusCode = c; return res; };
      res.json = (d) => { res.body = d; return res; };

      errorHandler(new Error('boom'), {}, res, () => {});
      expect(res.statusCode).toBe(500);
      expect(res.body.detalles).toBe('boom');
    });
  });

  describe('notFoundHandler', () => {
    it('should respond with 404', () => {
      const res = { statusCode: null, body: null };
      res.status = (c) => { res.statusCode = c; return res; };
      res.json = (d) => { res.body = d; return res; };

      notFoundHandler({ originalUrl: '/nope' }, res);
      expect(res.statusCode).toBe(404);
      expect(res.body.path).toBe('/nope');
    });
  });
});
