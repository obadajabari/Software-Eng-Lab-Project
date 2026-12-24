// Reads the settings from environment variables and stops the server if one is missing.
function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

module.exports = {
  port: process.env.PORT || 3000,
  jwtSecret: required('JWT_SECRET'),
  studentEmailDomain: required('STUDENT_EMAIL_DOMAIN').toLowerCase(),
  staffEmailDomain: required('STAFF_EMAIL_DOMAIN').toLowerCase(),
};
