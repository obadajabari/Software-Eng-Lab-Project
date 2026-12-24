// Integration tests: what drivers can do with slots, with a real database.
const { prisma, loginAs, createArea, cleanUp } = require('./helpers');

let area;
let student;
let staff;

beforeAll(async () => {
  [area, student, staff] = await Promise.all([createArea(), loginAs('STUDENT'), loginAs('STAFF')]);
});
afterEach(() => prisma.parkingSlot.deleteMany({ where: { areaId: area.id } }));
afterAll(cleanUp);

const addSlot = (slotNumber, designation = 'STUDENT') =>
  prisma.parkingSlot.create({ data: { areaId: area.id, slotNumber, designation } });

test('a student occupies a slot, sees it, and releases it', async () => {
  const slot = await addSlot('T-1');

  const occupied = await student.post(`/api/slots/${slot.id}/occupy`);
  expect(occupied.status).toBe(200);
  expect(occupied.body).toMatchObject({ status: 'OCCUPIED', occupiedByMe: true });
  expect((await student.get('/api/slots/mine')).body.id).toBe(slot.id);

  const released = await student.post(`/api/slots/${slot.id}/release`);
  expect(released.body).toMatchObject({ status: 'AVAILABLE', occupiedByMe: false });
  expect((await student.get('/api/slots/mine')).status).toBe(204);

  const events = await prisma.slotEvent.findMany({ where: { slotId: slot.id }, orderBy: { id: 'asc' } });
  expect(events.map((event) => event.action)).toEqual(['OCCUPY', 'RELEASE']);
});

test('a user cannot hold two slots', async () => {
  const [first, second] = [await addSlot('T-1'), await addSlot('T-2')];
  await student.post(`/api/slots/${first.id}/occupy`);
  const res = await student.post(`/api/slots/${second.id}/occupy`);
  expect(res.status).toBe(409);
  expect(res.body.error.message).toBe('You already occupy a slot');
});

test('FR-08: a student is refused a Staff slot, staff is not', async () => {
  const slot = await addSlot('T-1', 'STAFF');
  expect((await student.post(`/api/slots/${slot.id}/occupy`)).status).toBe(403);
  expect((await staff.post(`/api/slots/${slot.id}/occupy`)).status).toBe(200);
});

test('nobody can release or take a slot that someone else holds', async () => {
  const slot = await addSlot('T-1');
  await student.post(`/api/slots/${slot.id}/occupy`);
  expect((await staff.post(`/api/slots/${slot.id}/release`)).status).toBe(403);
  expect((await staff.post(`/api/slots/${slot.id}/occupy`)).status).toBe(409);
});

test('NFR-06: when 10 users want the same slot, exactly one gets it', async () => {
  const slot = await addSlot('T-1');
  const users = await Promise.all(Array.from({ length: 10 }, () => loginAs('STUDENT')));
  const answers = await Promise.all(users.map((user) => user.post(`/api/slots/${slot.id}/occupy`)));
  const statuses = answers.map((res) => res.status).sort();
  expect(statuses).toEqual([200, ...Array(9).fill(409)]);
});

test('one user clicking 5 slots at once gets exactly one', async () => {
  const slots = await Promise.all([1, 2, 3, 4, 5].map((n) => addSlot(`T-${n}`)));
  const user = await loginAs('STUDENT');
  const answers = await Promise.all(slots.map((slot) => user.post(`/api/slots/${slot.id}/occupy`)));
  const statuses = answers.map((res) => res.status).sort();
  expect(statuses).toEqual([200, 409, 409, 409, 409]);
});

test('FR-05: filter by area and status', async () => {
  const slot = await addSlot('T-1');
  await addSlot('T-2');
  await student.post(`/api/slots/${slot.id}/occupy`);

  const free = await student.get(`/api/slots?areaId=${area.id}&status=AVAILABLE`);
  expect(free.body.map((s) => s.slotNumber)).toEqual(['T-2']);
  expect((await student.get('/api/slots?status=BROKEN')).status).toBe(400);
  expect((await student.get('/api/slots?areaId=abc')).status).toBe(400);
});

test('a slot that does not exist returns 404', async () => {
  expect((await student.post('/api/slots/2000000000/occupy')).status).toBe(404);
});
