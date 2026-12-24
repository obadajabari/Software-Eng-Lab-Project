// API addresses that drivers use for the slots.
const express = require('express');
const { slotService } = require('../container');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  res.json(await slotService.list(req.user));
});

module.exports = router;
