// Unit tests: the shape of error answers.
const ApiError = require('../../src/errors/ApiError');
const { errorHandler } = require('../../src/middleware/errorHandler');

function fakeResponse() {
  const res = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
}

test('an ApiError keeps its status, code and message', () => {
  const res = fakeResponse();
  errorHandler(new ApiError(409, 'SLOT_OCCUPIED', 'Slot already occupied'), {}, res, () => {});

  expect(res.status).toHaveBeenCalledWith(409);
  expect(res.json).toHaveBeenCalledWith({
    error: { code: 'SLOT_OCCUPIED', message: 'Slot already occupied' },
  });
});

test('an unexpected error becomes a 500 that hides the details', () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  const res = fakeResponse();
  errorHandler(new Error('password of the database is 123'), {}, res, () => {});

  expect(res.status).toHaveBeenCalledWith(500);
  expect(JSON.stringify(res.json.mock.calls[0][0])).not.toContain('123');
  log.mockRestore();
});
