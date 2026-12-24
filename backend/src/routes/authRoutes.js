// API addresses for register, login and logout.
const express = require('express');
const { authService } = require('../container');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  res.status(201).json(await authService.register(req.body ?? {}));
});

router.post('/login', async (req, res) => {
  res.json(await authService.login(req.body ?? {}));
});

router.post('/logout', authenticate, (req, res) => {
  res.status(204).end();
});

module.exports = router;
