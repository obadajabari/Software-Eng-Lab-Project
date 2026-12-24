// Unit tests: which slots each role may occupy.
const { StudentPolicy, StaffPolicy } = require('../../src/policies/parkingPolicies');

const studentSlot = { designation: 'STUDENT' };
const staffSlot = { designation: 'STAFF' };

test('BR-06: a student may use only Student slots', () => {
  expect(new StudentPolicy().canOccupy(studentSlot)).toBe(true);
  expect(new StudentPolicy().canOccupy(staffSlot)).toBe(false);
});

test('BR-06: staff may use both kinds of slot', () => {
  expect(new StaffPolicy().canOccupy(studentSlot)).toBe(true);
  expect(new StaffPolicy().canOccupy(staffSlot)).toBe(true);
});
