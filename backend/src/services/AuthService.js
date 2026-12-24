// Rules for accounts: register, log in and check tokens.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const ApiError = require('../errors/ApiError');

const TOKEN_LIFETIME = '8h';
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;

class AuthService {
  constructor({ users, jwtSecret, studentEmailDomain, staffEmailDomain }) {
    this.users = users;
    this.jwtSecret = jwtSecret;
    this.domains = { STUDENT: studentEmailDomain, STAFF: staffEmailDomain };
  }

  async register({ fullName, email, password, role }) {
    const cleanName = String(fullName ?? '').trim();
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    this.#validate(cleanName, cleanEmail, password, role);

    if (await this.users.findByEmail(cleanEmail)) {
      throw new ApiError(409, 'EMAIL_EXISTS', 'Email already in use');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.users.create({ fullName: cleanName, email: cleanEmail, passwordHash, role });
    return { id: user.id, email: user.email, role: user.role };
  }

  async login({ email, password }) {
    const user = await this.users.findByEmail(String(email ?? '').trim().toLowerCase());
    const passwordIsRight = user && (await bcrypt.compare(String(password ?? ''), user.passwordHash));
    if (!passwordIsRight) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }
    const token = jwt.sign({ role: user.role }, this.jwtSecret, {
      subject: String(user.id),
      expiresIn: TOKEN_LIFETIME,
    });
    return { token, user: { id: user.id, fullName: user.fullName, role: user.role } };
  }

  verifyToken(token) {
    try {
      const payload = jwt.verify(token, this.jwtSecret, { algorithms: ['HS256'] });
      return { id: Number(payload.sub), role: payload.role };
    } catch {
      throw new ApiError(401, 'UNAUTHORIZED', 'Please log in');
    }
  }

  #validate(fullName, email, password, role) {
    if (!fullName || fullName.length > 100) {
      throw new ApiError(400, 'INVALID_NAME', 'Enter your full name');
    }
    if (!Object.hasOwn(this.domains, role)) {
      throw new ApiError(400, 'INVALID_ROLE', 'Role must be Student or Staff');
    }
    const [localPart, domain, ...rest] = email.split('@');
    if (!localPart || rest.length > 0 || domain !== this.domains[role] || email.length > 150) {
      throw new ApiError(400, 'INVALID_EMAIL', `Use your university email (@${this.domains[role]})`);
    }
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      throw new ApiError(400, 'WEAK_PASSWORD', `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }
    if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
      throw new ApiError(400, 'LONG_PASSWORD', 'Password is too long');
    }
  }
}

module.exports = AuthService;
