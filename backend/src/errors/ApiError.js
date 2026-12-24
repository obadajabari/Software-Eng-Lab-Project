// An expected error with an HTTP status, a code and a message for the user.
class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

module.exports = ApiError;
