// API address that lists the parking areas.
const express = require('express');
const { areas } = require('../container');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  const all = await areas.findAll();
  res.json(all.map(({ id, name }) => ({ id, name })));
});

module.exports = router;
