// API addresses for administrators only.
const express = require('express');
const { adminService, dashboardService } = require('../container');
const { authenticate, requireRole } = require('../middleware/auth');
const parseId = require('../middleware/parseId');

const router = express.Router();
router.use(authenticate, requireRole('ADMIN'));

router.get('/dashboard', async (req, res) => {
  res.json(await dashboardService.summary());
});

router.post('/slots', async (req, res) => {
  res.status(201).json(await adminService.addSlot(req.user, req.body ?? {}));
});

router.put('/slots/:id', async (req, res) => {
  res.json(await adminService.updateSlot(req.user, parseId(req.params.id), req.body ?? {}));
});

router.delete('/slots/:id', async (req, res) => {
  const confirmed = req.query.confirm === 'true';
  await adminService.removeSlot(req.user, parseId(req.params.id), confirmed);
  res.status(204).end();
});

router.patch('/slots/:id/status', async (req, res) => {
  res.json(await adminService.setStatus(req.user, parseId(req.params.id), req.body?.status));
});

module.exports = router;
