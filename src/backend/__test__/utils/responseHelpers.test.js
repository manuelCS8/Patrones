const { sendError, sendSuccess, handleServiceResult, asyncHandler } = require('../../utils/responseHelpers');

function mockRes() {
  const res = { statusCode: null, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; return res; };
  return res;
}

describe('responseHelpers', () => {
  describe('sendError', () => {
    it('should set status and error message', () => {
      const res = mockRes();
      sendError(res, 404, 'Not found');
      expect(res.statusCode).toBe(404);
      expect(res.body).toEqual({ error: 'Not found' });
    });

    it('should include detalles when provided', () => {
      const res = mockRes();
      sendError(res, 500, 'Server error', 'some detail');
      expect(res.body).toEqual({ error: 'Server error', detalles: 'some detail' });
    });
  });

  describe('sendSuccess', () => {
    it('should default to 200', () => {
      const res = mockRes();
      sendSuccess(res, { ok: true });
      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ ok: true });
    });

    it('should use custom status', () => {
      const res = mockRes();
      sendSuccess(res, { id: 1 }, 201);
      expect(res.statusCode).toBe(201);
    });
  });

  describe('handleServiceResult', () => {
    it('should return success envelope', () => {
      const res = mockRes();
      handleServiceResult(res, { success: true, message: 'ok' }, 201);
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('should return error envelope on failure', () => {
      const res = mockRes();
      handleServiceResult(res, { success: false, error: 'bad' });
      expect(res.statusCode).toBe(400);
      expect(res.body).toEqual({ success: false, error: 'bad' });
    });
  });

  describe('asyncHandler', () => {
    it('should call the wrapped function', async () => {
      const fn = jest.fn((req, res) => res.json({ ok: true }));
      const wrapped = asyncHandler(fn);
      const res = mockRes();
      await wrapped({}, res, jest.fn());
      expect(fn).toHaveBeenCalled();
    });

    it('should forward errors to next', async () => {
      const err = new Error('boom');
      const fn = jest.fn(() => Promise.reject(err));
      const next = jest.fn();
      await asyncHandler(fn)({}, mockRes(), next);
      expect(next).toHaveBeenCalledWith(err);
    });
  });
});
