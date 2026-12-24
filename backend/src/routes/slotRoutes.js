// API addresses that drivers use for the slots.
const express = require('express');
const ApiError = require('../errors/ApiError');
const { slotService } = require('../container');
const { authenticate } = require('../middleware/auth');
const parseId = require('../middleware/parseId');

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  const { areaId, status } = req.query;
  if (status && !['AVAILABLE', 'OCCUPIED'].includes(status)) {
    throw new ApiError(400, 'INVALID_STATUS', 'Status must be AVAILABLE or OCCUPIED');
  }
  const filters = {
    areaId: areaId ? parseId(areaId) : undefined,
    status: status || undefined,
  };
  res.json(await slotService.list(req.user, filters));
});

module.exports = router;
