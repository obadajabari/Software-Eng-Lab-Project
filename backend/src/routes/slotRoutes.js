// API addresses that drivers use for the slots.
const express = require('express');
const ApiError = require('../errors/ApiError');
const { slotService } = require('../container');
const { authenticate, requireRole } = require('../middleware/auth');
const parseId = require('../middleware/parseId');

const router = express.Router();
router.use(authenticate);

const driversOnly = requireRole('STUDENT', 'STAFF');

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

router.get('/mine', driversOnly, async (req, res) => {
  const slot = await slotService.findMine(req.user);
  if (!slot) return res.status(204).end();
  return res.json(slot);
});

router.post('/:id/occupy', driversOnly, async (req, res) => {
  res.json(await slotService.occupy(req.user, parseId(req.params.id)));
});

router.post('/:id/release', driversOnly, async (req, res) => {
  res.json(await slotService.release(req.user, parseId(req.params.id)));
});

module.exports = router;
