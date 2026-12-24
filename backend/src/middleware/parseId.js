// Turns the id in the address into a number and refuses anything else.
const ApiError = require('../errors/ApiError');

function parseId(text) {
  const id = Number(text);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw new ApiError(400, 'INVALID_ID', 'The id must be a positive number');
  }
  return id;
}

module.exports = parseId;
