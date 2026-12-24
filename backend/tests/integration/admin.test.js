// Integration tests: what administrators can do, with a real database.
const { prisma, loginAs, createArea, cleanUp } = require('./helpers');

let area;
let admin;
let student;

beforeAll(async () => {
  [area, admin, student] = await Promise.all([createArea(), loginAs('ADMIN'), loginAs('STUDENT')]);
});
afterEach(() => prisma.parkingSlot.deleteMany({ where: { areaId: area.id } }));
afterAll(cleanUp);

const newSlot = (change) => ({ areaId: area.id, slotNumber: 'T-1', designation: 'STUDENT', ...change });

test('full life of a slot: add, read, update, delete', async () => {
  const added = await admin.post('/api/admin/slots', newSlot());
  expect(added.status).toBe(201);
  expect(added.body.status).toBe('AVAILABLE');
  const url = `/api/admin/slots/${added.body.id}`;

  const updated = await admin.put(url, newSlot({ slotNumber: 'T-9', designation: 'STAFF' }));
  expect(updated.body).toMatchObject({ slotNumber: 'T-9', designation: 'STAFF' });

  const list = await admin.get(`/api/slots?areaId=${area.id}`);
  expect(list.body.map((slot) => slot.slotNumber)).toEqual(['T-9']);

  expect((await admin.delete(url)).status).toBe(204);
  expect((await admin.delete(url)).status).toBe(404);
});

test('adding a repeated number or wrong data is refused', async () => {
  await admin.post('/api/admin/slots', newSlot());
  expect((await admin.post('/api/admin/slots', newSlot())).status).toBe(409);
  expect((await admin.post('/api/admin/slots', newSlot({ slotNumber: '' }))).status).toBe(400);
  expect((await admin.post('/api/admin/slots', newSlot({ designation: 'VISITOR' }))).status).toBe(400);
  expect((await admin.post('/api/admin/slots', newSlot({ areaId: 2000000000 }))).status).toBe(400);
});

test('an occupied slot is deleted only with confirm=true', async () => {
  const { id } = (await admin.post('/api/admin/slots', newSlot())).body;
  await student.post(`/api/slots/${id}/occupy`);
  expect((await admin.delete(`/api/admin/slots/${id}`)).status).toBe(409);
  expect((await admin.delete(`/api/admin/slots/${id}?confirm=true`)).status).toBe(204);
});

test('FR-12: Available frees a slot from its driver, Occupied blocks it, and both are recorded', async () => {
  const { id } = (await admin.post('/api/admin/slots', newSlot())).body;
  await student.post(`/api/slots/${id}/occupy`);
  const res = await admin.patch(`/api/admin/slots/${id}/status`, { status: 'AVAILABLE' });
  expect(res.body.status).toBe('AVAILABLE');
  expect((await student.get('/api/slots/mine')).status).toBe(204);

  const blocked = await admin.patch(`/api/admin/slots/${id}/status`, { status: 'OCCUPIED' });
  expect(blocked.body.status).toBe('OCCUPIED');
  const refused = await student.post(`/api/slots/${id}/occupy`);
  expect(refused.status).toBe(409);
  expect(refused.body.error.code).toBe('SLOT_OCCUPIED');

  const events = await prisma.slotEvent.findMany({ where: { slotId: id }, orderBy: { id: 'asc' } });
  expect(events.map((event) => event.action)).toEqual(['ADD', 'OCCUPY', 'STATUS_CHANGE', 'STATUS_CHANGE']);

  expect((await admin.patch(`/api/admin/slots/${id}/status`, { status: 'GONE' })).status).toBe(400);
});

test('the dashboard counts the slots of an area', async () => {
  const { id } = (await admin.post('/api/admin/slots', newSlot())).body;
  await admin.post('/api/admin/slots', newSlot({ slotNumber: 'T-2' }));
  await student.post(`/api/slots/${id}/occupy`);
  const { body } = await admin.get('/api/admin/dashboard');
  expect(body.areas.find((row) => row.id === area.id)).toMatchObject({ total: 2, available: 1, occupied: 1 });
});
